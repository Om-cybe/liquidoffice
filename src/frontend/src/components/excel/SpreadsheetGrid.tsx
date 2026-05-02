import { evaluateCell, formatValue } from "@/lib/formulaEngine";
import { cn } from "@/lib/utils";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import type { CellFormatting } from "./ExcelToolbar";

export type CellAddress = { row: number; col: number };
export type SelectionRange = { start: CellAddress; end: CellAddress };

const NUM_COLS = 26;
const VISIBLE_ROWS = 100;
const DEFAULT_COL_WIDTH = 100;
const ROW_HEADER_WIDTH = 48;

export interface SheetData {
  cells: Record<string, string>; // key: "r,c"
  colWidths: Record<number, number>;
}

export function createEmptySheetData(): SheetData {
  return { cells: {}, colWidths: {} };
}

export function parseSheetFromCSV(csv: string): SheetData {
  const cells: Record<string, string> = {};
  const lines = csv.split(/\r?\n/);
  lines.forEach((line, ri) => {
    const cols = parseCSVLine(line);
    cols.forEach((val, ci) => {
      if (val) cells[`${ri},${ci}`] = val;
    });
  });
  return { cells, colWidths: {} };
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuote = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuote && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else inQuote = !inQuote;
    } else if (ch === "," && !inQuote) {
      result.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

function cellKey(row: number, col: number) {
  return `${row},${col}`;
}
function colLabel(ci: number) {
  return String.fromCharCode(65 + ci);
}

interface SpreadsheetGridProps {
  data: SheetData;
  onChange: (data: SheetData) => void;
  selectedCell: CellAddress | null;
  selection: SelectionRange | null;
  onSelectCell: (cell: CellAddress) => void;
  onSelectRange: (range: SelectionRange) => void;
  formatting: Record<string, Partial<CellFormatting>>;
  onCellEditing: (cell: CellAddress | null) => void;
}

export function SpreadsheetGrid({
  data,
  onChange,
  selectedCell,
  selection,
  onSelectCell,
  onSelectRange,
  formatting,
  onCellEditing,
}: SpreadsheetGridProps) {
  const [editingCell, setEditingCell] = useState<CellAddress | null>(null);
  const [editValue, setEditValue] = useState("");
  const [resizingCol, setResizingCol] = useState<number | null>(null);
  const [resizeStartX, setResizeStartX] = useState(0);
  const [resizeStartWidth, setResizeStartWidth] = useState(0);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    row: number;
    col: number;
  } | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Build grid adapter for formula evaluation
  const gridAdapter = useMemo(
    () => ({
      getCellRaw(row: number, col: number): string {
        return data.cells[cellKey(row, col)] ?? "";
      },
    }),
    [data.cells],
  );

  function getDisplayValue(row: number, col: number): string {
    const raw = data.cells[cellKey(row, col)] ?? "";
    const fmt = formatting[cellKey(row, col)];
    const evaluated = evaluateCell(raw, gridAdapter);
    return formatValue(evaluated, fmt?.numberFormat ?? "general");
  }

  function startEditing(cell: CellAddress) {
    const raw = data.cells[cellKey(cell.row, cell.col)] ?? "";
    setEditingCell(cell);
    setEditValue(raw);
    onCellEditing(cell);
    setTimeout(
      () => inputRefs.current[cellKey(cell.row, cell.col)]?.focus(),
      0,
    );
  }

  function commitEdit(cell: CellAddress, value: string) {
    const newCells = { ...data.cells };
    if (value === "") delete newCells[cellKey(cell.row, cell.col)];
    else newCells[cellKey(cell.row, cell.col)] = value;
    onChange({ ...data, cells: newCells });
    setEditingCell(null);
    onCellEditing(null);
  }

  function cancelEdit() {
    setEditingCell(null);
    onCellEditing(null);
  }

  // Sync formula bar edits into edit value
  // (handled by parent passing value through props would be complex — keep local)

  function isInSelection(row: number, col: number): boolean {
    if (!selection)
      return selectedCell?.row === row && selectedCell?.col === col;
    const minR = Math.min(selection.start.row, selection.end.row);
    const maxR = Math.max(selection.start.row, selection.end.row);
    const minC = Math.min(selection.start.col, selection.end.col);
    const maxC = Math.max(selection.start.col, selection.end.col);
    return row >= minR && row <= maxR && col >= minC && col <= maxC;
  }

  function handleCellMouseDown(e: MouseEvent, row: number, col: number) {
    if (editingCell && (editingCell.row !== row || editingCell.col !== col)) {
      commitEdit(editingCell, editValue);
    }
    if (e.shiftKey && selectedCell) {
      onSelectRange({ start: selectedCell, end: { row, col } });
    } else {
      onSelectCell({ row, col });
    }
    setContextMenu(null);
  }

  function handleCellDoubleClick(row: number, col: number) {
    startEditing({ row, col });
  }

  function handleCellKeyDown(e: KeyboardEvent, row: number, col: number) {
    if (e.key === "F2" || (e.key.length === 1 && !e.ctrlKey && !e.metaKey)) {
      if (!editingCell || editingCell.row !== row || editingCell.col !== col) {
        if (e.key !== "F2" && e.key !== "Enter") {
          startEditing({ row, col });
          // pre-fill with the typed char by clearing the raw value
          setEditValue(e.key);
          return;
        }
        startEditing({ row, col });
        return;
      }
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      if (!editingCell) {
        const newCells = { ...data.cells };
        delete newCells[cellKey(row, col)];
        onChange({ ...data, cells: newCells });
        return;
      }
    }
    navigateKeydown(e, row, col);
  }

  function navigateKeydown(e: KeyboardEvent, row: number, col: number) {
    let nextRow = row;
    let nextCol = col;
    if (e.key === "ArrowRight" || e.key === "Tab") {
      nextCol = Math.min(col + 1, NUM_COLS - 1);
      e.preventDefault();
    } else if (e.key === "ArrowLeft") {
      nextCol = Math.max(col - 1, 0);
      e.preventDefault();
    } else if (e.key === "ArrowDown" || e.key === "Enter") {
      nextRow = Math.min(row + 1, VISIBLE_ROWS - 1);
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      nextRow = Math.max(row - 1, 0);
      e.preventDefault();
    }
    if (nextRow !== row || nextCol !== col) {
      onSelectCell({ row: nextRow, col: nextCol });
      const el = inputRefs.current[cellKey(nextRow, nextCol)];
      if (el) el.focus();
    }
  }

  function handleEditKeyDown(
    e: KeyboardEvent<HTMLInputElement>,
    row: number,
    col: number,
  ) {
    if (e.key === "Enter") {
      e.preventDefault();
      commitEdit({ row, col }, editValue);
      onSelectCell({ row: Math.min(row + 1, VISIBLE_ROWS - 1), col });
    } else if (e.key === "Escape") {
      cancelEdit();
    } else if (e.key === "Tab") {
      e.preventDefault();
      commitEdit({ row, col }, editValue);
      onSelectCell({ row, col: Math.min(col + 1, NUM_COLS - 1) });
    }
  }

  // Column resize
  function startColResize(e: MouseEvent, ci: number) {
    e.preventDefault();
    setResizingCol(ci);
    setResizeStartX(e.clientX);
    setResizeStartWidth(data.colWidths[ci] ?? DEFAULT_COL_WIDTH);
  }

  useEffect(() => {
    if (resizingCol === null) return;
    function onMouseMove(e: globalThis.MouseEvent) {
      const delta = e.clientX - resizeStartX;
      const newWidth = Math.max(40, resizeStartWidth + delta);
      onChange({
        ...data,
        colWidths: { ...data.colWidths, [resizingCol!]: newWidth },
      });
    }
    function onMouseUp() {
      setResizingCol(null);
    }
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [resizingCol, resizeStartX, resizeStartWidth, data, onChange]);

  // Context menu: insert/delete row/col
  function handleContextMenu(e: MouseEvent, row: number, col: number) {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, row, col });
  }

  function closeContextMenu() {
    setContextMenu(null);
  }

  function insertRowAbove(row: number) {
    const newCells: Record<string, string> = {};
    for (const [key, val] of Object.entries(data.cells)) {
      const [r, c] = key.split(",").map(Number);
      if (r >= row) newCells[cellKey(r + 1, c)] = val;
      else newCells[key] = val;
    }
    onChange({ ...data, cells: newCells });
    closeContextMenu();
  }

  function insertRowBelow(row: number) {
    insertRowAbove(row + 1);
  }

  function deleteRow(row: number) {
    const newCells: Record<string, string> = {};
    for (const [key, val] of Object.entries(data.cells)) {
      const [r, c] = key.split(",").map(Number);
      if (r === row) continue;
      newCells[cellKey(r > row ? r - 1 : r, c)] = val;
    }
    onChange({ ...data, cells: newCells });
    closeContextMenu();
  }

  function insertColLeft(col: number) {
    const newCells: Record<string, string> = {};
    for (const [key, val] of Object.entries(data.cells)) {
      const [r, c] = key.split(",").map(Number);
      if (c >= col) newCells[cellKey(r, c + 1)] = val;
      else newCells[key] = val;
    }
    onChange({ ...data, cells: newCells });
    closeContextMenu();
  }

  function deleteCol(col: number) {
    const newCells: Record<string, string> = {};
    for (const [key, val] of Object.entries(data.cells)) {
      const [r, c] = key.split(",").map(Number);
      if (c === col) continue;
      newCells[cellKey(r, c > col ? c - 1 : c)] = val;
    }
    onChange({ ...data, cells: newCells });
    closeContextMenu();
  }

  // Select entire row/col
  function selectEntireRow(row: number) {
    onSelectRange({ start: { row, col: 0 }, end: { row, col: NUM_COLS - 1 } });
  }

  function selectEntireCol(col: number) {
    onSelectRange({
      start: { row: 0, col },
      end: { row: VISIBLE_ROWS - 1, col },
    });
  }

  const rows = Array.from({ length: VISIBLE_ROWS }, (_, i) => i);
  const cols = Array.from({ length: NUM_COLS }, (_, i) => i);

  return (
    <div
      className="relative flex-1 overflow-auto"
      data-ocid="excel.grid_container"
    >
      {/* Grid */}
      <table
        className="border-collapse text-xs select-none"
        style={{
          tableLayout: "fixed",
          minWidth: ROW_HEADER_WIDTH + NUM_COLS * DEFAULT_COL_WIDTH,
        }}
      >
        <colgroup>
          <col style={{ width: ROW_HEADER_WIDTH }} />
          {cols.map((ci) => (
            <col
              key={ci}
              style={{ width: data.colWidths[ci] ?? DEFAULT_COL_WIDTH }}
            />
          ))}
        </colgroup>
        <thead className="sticky top-0 z-10">
          <tr>
            {/* Corner */}
            <th
              className="border border-white/8 bg-white/5 text-foreground/30 font-normal"
              style={{ width: ROW_HEADER_WIDTH }}
            />
            {cols.map((ci) => (
              <th
                key={ci}
                className={cn(
                  "relative border border-white/8 px-2 py-1 text-center font-medium",
                  "bg-white/5 text-foreground/55 cursor-pointer hover:bg-white/10 transition-smooth",
                  isInSelection(-1, ci) && "bg-green-500/15 text-green-300",
                )}
                onClick={() => selectEntireCol(ci)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") selectEntireCol(ci);
                }}
                onContextMenu={(e) => handleContextMenu(e, 0, ci)}
                // biome-ignore lint/a11y/noNoninteractiveTabindex: col header keyboard access
                tabIndex={0}
                data-ocid={`excel.col_header.${ci + 1}`}
              >
                {colLabel(ci)}
                {/* resize handle */}
                <span
                  className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-green-400/40 transition-smooth"
                  onMouseDown={(e) => startColResize(e, ci)}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((ri) => (
            <tr key={ri} data-ocid={`excel.row.${ri + 1}`}>
              {/* Row header */}
              <td
                className={cn(
                  "border border-white/8 px-2 py-0.5 text-center font-mono",
                  "bg-white/5 text-foreground/40 cursor-pointer hover:bg-white/10 transition-smooth",
                  isInSelection(ri, -1) && "bg-green-500/15 text-green-300",
                )}
                onClick={() => selectEntireRow(ri)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") selectEntireRow(ri);
                }}
                // biome-ignore lint/a11y/noNoninteractiveTabindex: row header keyboard access
                tabIndex={0}
                style={{ width: ROW_HEADER_WIDTH }}
                data-ocid={ri < 6 ? `excel.row_header.${ri + 1}` : undefined}
              >
                {ri + 1}
              </td>
              {cols.map((ci) => {
                const key = cellKey(ri, ci);
                const isSelected =
                  selectedCell?.row === ri && selectedCell?.col === ci;
                const inSel = isInSelection(ri, ci);
                const isEditing =
                  editingCell?.row === ri && editingCell?.col === ci;
                const fmt = formatting[key];
                const displayVal = getDisplayValue(ri, ci);

                return (
                  <td
                    key={ci}
                    className={cn(
                      "border border-white/8 p-0 relative overflow-hidden",
                      inSel && !isSelected && "bg-green-500/10",
                      isSelected &&
                        "outline outline-2 outline-green-400/70 outline-offset-[-1px] z-[1]",
                    )}
                    onMouseDown={(e) => handleCellMouseDown(e, ri, ci)}
                    onDoubleClick={() => handleCellDoubleClick(ri, ci)}
                    onContextMenu={(e) => handleContextMenu(e, ri, ci)}
                    tabIndex={isSelected ? 0 : -1}
                    onKeyDown={(e) => {
                      if (!isEditing) handleCellKeyDown(e, ri, ci);
                    }}
                    style={{
                      background: fmt?.bgColor ? fmt.bgColor : undefined,
                    }}
                    data-ocid={
                      ci === 0 && ri < 6 ? `excel.cell.${ri + 1}` : undefined
                    }
                  >
                    {isEditing ? (
                      <input
                        ref={(el) => {
                          inputRefs.current[key] = el;
                        }}
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => handleEditKeyDown(e, ri, ci)}
                        onBlur={() =>
                          commitEdit({ row: ri, col: ci }, editValue)
                        }
                        className="absolute inset-0 w-full h-full px-2 bg-[rgba(20,30,60,0.95)] border-none outline-none text-foreground/90 font-mono z-10"
                        style={{
                          fontSize: fmt?.fontSize ?? 12,
                          fontWeight: fmt?.bold ? "bold" : "normal",
                          fontStyle: fmt?.italic ? "italic" : "normal",
                          color: fmt?.textColor || undefined,
                          textAlign: fmt?.align ?? "left",
                        }}
                      />
                    ) : (
                      <div
                        ref={(el) => {
                          if (el && isSelected) {
                            const td = el.closest("td");
                            if (td) (td as HTMLElement).focus();
                          }
                        }}
                        className="px-2 py-1 h-full min-h-[26px] whitespace-nowrap overflow-hidden text-ellipsis"
                        style={{
                          fontSize: fmt?.fontSize ?? 12,
                          fontWeight: fmt?.bold ? "bold" : "normal",
                          fontStyle: fmt?.italic ? "italic" : "normal",
                          color: fmt?.textColor || "rgba(232,232,255,0.82)",
                          textAlign: fmt?.align ?? "left",
                        }}
                      >
                        {displayVal}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 glass-dark border border-white/15 rounded-xl py-1 shadow-xl min-w-[180px]"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onMouseLeave={closeContextMenu}
          data-ocid="excel.context_menu"
        >
          {[
            {
              label: "Insert row above",
              action: () => insertRowAbove(contextMenu.row),
            },
            {
              label: "Insert row below",
              action: () => insertRowBelow(contextMenu.row),
            },
            { label: "Delete row", action: () => deleteRow(contextMenu.row) },
            null,
            {
              label: "Insert column left",
              action: () => insertColLeft(contextMenu.col),
            },
            {
              label: "Delete column",
              action: () => deleteCol(contextMenu.col),
            },
          ].map((item, i) =>
            item === null ? (
              // biome-ignore lint/suspicious/noArrayIndexKey: static separator list
              <div key={`sep-${i}`} className="my-1 border-t border-white/10" />
            ) : (
              <button
                key={item.label}
                type="button"
                className="w-full text-left px-4 py-2 text-xs text-foreground/80 hover:bg-white/10 hover:text-foreground transition-smooth"
                onClick={item.action}
                data-ocid={`excel.context_menu_item.${i + 1}`}
              >
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

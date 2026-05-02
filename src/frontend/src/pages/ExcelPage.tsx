import { FileManager } from "@/components/FileManager";
import {
  type CellFormatting,
  ExcelToolbar,
} from "@/components/excel/ExcelToolbar";
import { FormulaBar } from "@/components/excel/FormulaBar";
import { type Sheet, SheetTabs } from "@/components/excel/SheetTabs";
import {
  type CellAddress,
  type SelectionRange,
  type SheetData,
  SpreadsheetGrid,
  createEmptySheetData,
  parseSheetFromCSV,
} from "@/components/excel/SpreadsheetGrid";
import { exportFileAsDownload, saveFile } from "@/lib/fileStorage";
import { evaluateCell } from "@/lib/formulaEngine";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { Table2 } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ---- types ----
interface SpreadsheetDoc {
  sheets: Sheet[];
  sheetData: Record<string, SheetData>;
  formatting: Record<string, Record<string, Partial<CellFormatting>>>; // sheetId -> cellKey -> fmt
}

function createDefaultDoc(): SpreadsheetDoc {
  const sheetId = `sheet-${Date.now()}`;
  return {
    sheets: [{ id: sheetId, name: "Sheet1" }],
    sheetData: { [sheetId]: createEmptySheetData() },
    formatting: { [sheetId]: {} },
  };
}

function parseDoc(content: string): SpreadsheetDoc {
  try {
    const parsed = JSON.parse(content) as SpreadsheetDoc;
    if (parsed.sheets && parsed.sheetData) return parsed;
  } catch {
    /* empty */
  }
  return createDefaultDoc();
}

const DEFAULT_FMT: CellFormatting = {
  bold: false,
  italic: false,
  align: "left",
  textColor: "",
  bgColor: "",
  numberFormat: "general",
  fontSize: 12,
};

function cellKey(row: number, col: number) {
  return `${row},${col}`;
}
function colLabel(ci: number) {
  return String.fromCharCode(65 + ci);
}

function docToCSV(sheetData: SheetData): string {
  const maxRow = Math.max(
    ...Object.keys(sheetData.cells).map((k) => Number(k.split(",")[0])),
    0,
  );
  const maxCol = Math.max(
    ...Object.keys(sheetData.cells).map((k) => Number(k.split(",")[1])),
    0,
  );
  const rows: string[] = [];
  for (let r = 0; r <= maxRow; r++) {
    const row: string[] = [];
    for (let c = 0; c <= maxCol; c++) {
      const val = sheetData.cells[cellKey(r, c)] ?? "";
      row.push(val.includes(",") ? `"${val.replace(/"/g, '""')}"` : val);
    }
    rows.push(row.join(","));
  }
  return rows.join("\n");
}

export function ExcelPage() {
  const {
    currentFile,
    setCurrentFile,
    updateCurrentContent,
    markClean,
    isDirty,
  } = useAppStore();
  const [fileManagerOpen, setFileManagerOpen] = useState(false);
  const [doc, setDoc] = useState<SpreadsheetDoc>(() => createDefaultDoc());
  const [activeSheetId, setActiveSheetId] = useState(() => doc.sheets[0].id);
  const [selectedCell, setSelectedCell] = useState<CellAddress | null>(null);
  const [selection, setSelection] = useState<SelectionRange | null>(null);
  const [_formulaValue, setFormulaValue] = useState("");
  const [formulaEditing, setFormulaEditing] = useState(false);
  const isInit = useRef(false);

  // Init or load file
  // biome-ignore lint/correctness/useExhaustiveDependencies: init-once pattern
  useEffect(() => {
    if (isInit.current) return;
    isInit.current = true;
    if (!currentFile || currentFile.type !== "excel") {
      const d = createDefaultDoc();
      const file = saveFile("Untitled Spreadsheet", "excel", JSON.stringify(d));
      setCurrentFile(file);
      setDoc(d);
      setActiveSheetId(d.sheets[0].id);
    } else {
      const d = parseDoc(currentFile.content);
      setDoc(d);
      setActiveSheetId(d.sheets[0]?.id ?? "");
    }
  }, []);

  // Sync selectedCell -> formula bar
  useEffect(() => {
    if (!selectedCell || formulaEditing) return;
    const raw =
      doc.sheetData[activeSheetId]?.cells[
        cellKey(selectedCell.row, selectedCell.col)
      ] ?? "";
    setFormulaValue(raw);
  }, [selectedCell, activeSheetId, doc, formulaEditing]);

  const updateDoc = useCallback(
    (newDoc: SpreadsheetDoc) => {
      setDoc(newDoc);
      updateCurrentContent(JSON.stringify(newDoc));
    },
    [updateCurrentContent],
  );

  const activeSheet = doc.sheetData[activeSheetId] ?? createEmptySheetData();
  const activeFormatting = doc.formatting[activeSheetId] ?? {};

  function updateActiveSheet(newData: SheetData) {
    updateDoc({
      ...doc,
      sheetData: { ...doc.sheetData, [activeSheetId]: newData },
    });
  }

  function getCellRef(): string {
    if (!selectedCell) return "";
    return `${colLabel(selectedCell.col)}${selectedCell.row + 1}`;
  }

  // Formula bar interactions
  function handleFormulaChange(v: string) {
    setFormulaValue(v);
    setFormulaEditing(true);
    if (selectedCell) {
      const newCells = { ...activeSheet.cells };
      if (v === "")
        delete newCells[cellKey(selectedCell.row, selectedCell.col)];
      else newCells[cellKey(selectedCell.row, selectedCell.col)] = v;
      updateActiveSheet({ ...activeSheet, cells: newCells });
    }
  }

  function handleFormulaCommit() {
    setFormulaEditing(false);
  }

  function handleFormulaCancel() {
    setFormulaEditing(false);
    if (selectedCell) {
      const raw =
        activeSheet.cells[cellKey(selectedCell.row, selectedCell.col)] ?? "";
      setFormulaValue(raw);
    }
  }

  // Cell formatting
  const currentCellFmt: CellFormatting = selectedCell
    ? {
        ...DEFAULT_FMT,
        ...(activeFormatting[cellKey(selectedCell.row, selectedCell.col)] ??
          {}),
      }
    : DEFAULT_FMT;

  function handleFormat(update: Partial<CellFormatting>) {
    if (!selectedCell) return;
    const key = cellKey(selectedCell.row, selectedCell.col);
    const updatedFmt = {
      ...doc.formatting,
      [activeSheetId]: {
        ...activeFormatting,
        [key]: { ...(activeFormatting[key] ?? {}), ...update },
      },
    };
    updateDoc({ ...doc, formatting: updatedFmt });
  }

  // Sheet management
  function addSheet() {
    const id = `sheet-${Date.now()}`;
    const name = `Sheet${doc.sheets.length + 1}`;
    const newDoc = {
      ...doc,
      sheets: [...doc.sheets, { id, name }],
      sheetData: { ...doc.sheetData, [id]: createEmptySheetData() },
      formatting: { ...doc.formatting, [id]: {} },
    };
    updateDoc(newDoc);
    setActiveSheetId(id);
  }

  function deleteSheet(id: string) {
    if (doc.sheets.length <= 1) return;
    const idx = doc.sheets.findIndex((s) => s.id === id);
    const newSheets = doc.sheets.filter((s) => s.id !== id);
    const newSheetData = { ...doc.sheetData };
    const newFormatting = { ...doc.formatting };
    delete newSheetData[id];
    delete newFormatting[id];
    updateDoc({
      ...doc,
      sheets: newSheets,
      sheetData: newSheetData,
      formatting: newFormatting,
    });
    const nextId = newSheets[Math.max(0, idx - 1)].id;
    setActiveSheetId(nextId);
  }

  function renameSheet(id: string, name: string) {
    updateDoc({
      ...doc,
      sheets: doc.sheets.map((s) => (s.id === id ? { ...s, name } : s)),
    });
  }

  // File operations
  function handleSave() {
    if (currentFile) {
      saveFile(currentFile.name, "excel", currentFile.content, currentFile.id);
      markClean();
    }
  }

  function handleNew() {
    const d = createDefaultDoc();
    const file = saveFile("Untitled Spreadsheet", "excel", JSON.stringify(d));
    setCurrentFile(file);
    setDoc(d);
    setActiveSheetId(d.sheets[0].id);
    setSelectedCell(null);
    setSelection(null);
  }

  function handleExportCsv() {
    const csv = docToCSV(activeSheet);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentFile?.name ?? "spreadsheet"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportCsv() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".csv,.tsv,.txt";
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      const text = await f.text();
      const imported = parseSheetFromCSV(text);
      const sheetId = `sheet-${Date.now()}`;
      const name = f.name.replace(/\.[^.]+$/, "");
      const newDoc = {
        ...doc,
        sheets: [...doc.sheets, { id: sheetId, name }],
        sheetData: { ...doc.sheetData, [sheetId]: imported },
        formatting: { ...doc.formatting, [sheetId]: {} },
      };
      updateDoc(newDoc);
      setActiveSheetId(sheetId);
    };
    input.click();
  }

  // Evaluated formula bar display
  const formulaBarDisplayValue = selectedCell
    ? (activeSheet.cells[cellKey(selectedCell.row, selectedCell.col)] ?? "")
    : "";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex-1 flex flex-col min-h-0 overflow-hidden"
      data-ocid="excel.page"
    >
      {/* Header strip */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
        <div className="flex items-center gap-2 min-w-0">
          <Table2 size={16} className="text-green-400 shrink-0" />
          <span className="font-medium text-sm text-foreground/80 truncate">
            {currentFile?.name ?? "New Spreadsheet"}
          </span>
          {isDirty && (
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFileManagerOpen(true)}
            className="px-3 py-1.5 text-xs text-foreground/50 hover:text-foreground/80 hover:bg-white/6 rounded-lg transition-smooth"
            data-ocid="excel.open_manager_button"
          >
            Open
          </button>
          <button
            type="button"
            onClick={handleSave}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-smooth",
              isDirty
                ? "bg-green-500/20 hover:bg-green-500/30 text-green-400"
                : "text-foreground/35 hover:bg-white/6",
            )}
            data-ocid="excel.save_button"
          >
            Save{isDirty && " *"}
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <ExcelToolbar
        formatting={currentCellFmt}
        onFormat={handleFormat}
        onNew={handleNew}
        onSave={handleSave}
        onOpen={() => setFileManagerOpen(true)}
        onExportCsv={handleExportCsv}
        onImportCsv={handleImportCsv}
        isDirty={isDirty}
      />

      {/* Formula bar */}
      <FormulaBar
        cellRef={getCellRef()}
        value={formulaBarDisplayValue}
        onChange={handleFormulaChange}
        onCommit={handleFormulaCommit}
        onCancel={handleFormulaCancel}
      />

      {/* Spreadsheet grid */}
      <div
        className="flex-1 overflow-hidden flex flex-col"
        data-ocid="excel.grid_wrapper"
      >
        <SpreadsheetGrid
          data={activeSheet}
          onChange={updateActiveSheet}
          selectedCell={selectedCell}
          selection={selection}
          onSelectCell={(cell) => {
            setSelectedCell(cell);
            setSelection(null);
          }}
          onSelectRange={(range) => {
            setSelection(range);
            setSelectedCell(range.start);
          }}
          formatting={activeFormatting}
          onCellEditing={(cell) => {
            if (cell) {
              setFormulaEditing(true);
            } else {
              setFormulaEditing(false);
            }
          }}
        />
      </div>

      {/* Sheet tabs */}
      <SheetTabs
        sheets={doc.sheets}
        activeId={activeSheetId}
        onSelect={(id) => {
          setActiveSheetId(id);
          setSelectedCell(null);
          setSelection(null);
        }}
        onAdd={addSheet}
        onDelete={deleteSheet}
        onRename={renameSheet}
      />

      <FileManager
        open={fileManagerOpen}
        tool="excel"
        onClose={() => setFileManagerOpen(false)}
      />
    </motion.div>
  );
}

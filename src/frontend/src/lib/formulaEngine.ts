/**
 * Formula Engine — evaluates spreadsheet formulas
 * Supports: =SUM(), =AVERAGE(), =MAX(), =MIN(), =COUNT(), arithmetic +,-,*,/
 */

export type CellValue = string | number | null;

export interface CellGrid {
  getCellRaw(row: number, col: number): string;
}

function colLetterToIndex(letter: string): number {
  return letter.toUpperCase().charCodeAt(0) - 65;
}

function parseCellRef(ref: string): [number, number] | null {
  const m = ref.trim().match(/^([A-Za-z]+)(\d+)$/);
  if (!m) return null;
  const col = colLetterToIndex(m[1]);
  const row = Number.parseInt(m[2], 10) - 1;
  return [row, col];
}

function parseRange(range: string): Array<[number, number]> {
  const parts = range.split(":");
  if (parts.length !== 2) return [];
  const start = parseCellRef(parts[0]);
  const end = parseCellRef(parts[1]);
  if (!start || !end) return [];
  const cells: Array<[number, number]> = [];
  for (let r = start[0]; r <= end[0]; r++) {
    for (let c = start[1]; c <= end[1]; c++) {
      cells.push([r, c]);
    }
  }
  return cells;
}

function getCellNumericValue(
  grid: CellGrid,
  row: number,
  col: number,
): number | null {
  const raw = grid.getCellRaw(row, col);
  const v = Number.parseFloat(raw);
  return Number.isFinite(v) ? v : null;
}

function resolveArg(grid: CellGrid, arg: string): number[] {
  const trimmedArg = arg.trim();
  if (trimmedArg.includes(":")) {
    return parseRange(trimmedArg)
      .map(([r, c]) => getCellNumericValue(grid, r, c))
      .filter((v): v is number => v !== null);
  }
  const ref = parseCellRef(trimmedArg);
  if (ref) {
    const v = getCellNumericValue(grid, ref[0], ref[1]);
    return v !== null ? [v] : [];
  }
  const n = Number.parseFloat(trimmedArg);
  return Number.isFinite(n) ? [n] : [];
}

function evaluateFunction(
  name: string,
  argsStr: string,
  grid: CellGrid,
): CellValue {
  const argParts = argsStr.split(",");
  const numbers = argParts.flatMap((a) => resolveArg(grid, a));

  switch (name.toUpperCase()) {
    case "SUM":
      return numbers.reduce((a, b) => a + b, 0);
    case "AVERAGE":
      return numbers.length > 0
        ? numbers.reduce((a, b) => a + b, 0) / numbers.length
        : 0;
    case "MAX":
      return numbers.length > 0 ? Math.max(...numbers) : 0;
    case "MIN":
      return numbers.length > 0 ? Math.min(...numbers) : 0;
    case "COUNT":
      return numbers.length;
    default:
      return "#NAME?";
  }
}

/**
 * Resolve cell references in an arithmetic expression
 */
function resolveCellRefs(expr: string, grid: CellGrid): string {
  return expr.replace(/[A-Za-z]+\d+/g, (ref) => {
    const parsed = parseCellRef(ref);
    if (!parsed) return ref;
    const raw = grid.getCellRaw(parsed[0], parsed[1]);
    const evaluated = evaluateCell(raw, grid);
    if (typeof evaluated === "number") return String(evaluated);
    if (
      typeof evaluated === "string" &&
      evaluated !== "" &&
      !evaluated.startsWith("#")
    ) {
      const n = Number.parseFloat(evaluated);
      return Number.isFinite(n) ? String(n) : "0";
    }
    return "0";
  });
}

/**
 * Main entry point: evaluate a cell's raw content.
 * Returns a display value (string or number).
 */
export function evaluateCell(raw: string, grid: CellGrid): CellValue {
  if (!raw || !raw.startsWith("=")) return raw;

  const formula = raw.slice(1).trim();

  // Match function call: NAME(args)
  const fnMatch = formula.match(/^([A-Za-z]+)\((.*)\)$/s);
  if (fnMatch) {
    try {
      return evaluateFunction(fnMatch[1], fnMatch[2], grid);
    } catch {
      return "#ERROR!";
    }
  }

  // Arithmetic expression with cell refs
  try {
    const resolved = resolveCellRefs(formula, grid);
    // Only allow safe arithmetic characters
    if (/^[\d\s+\-*/().]+$/.test(resolved)) {
      // biome-ignore lint/security/noGlobalEval: intentional safe formula eval
      const result = Function(`"use strict"; return (${resolved})`)() as number;
      return Number.isFinite(result) ? result : "#DIV/0!";
    }
    return "#VALUE!";
  } catch {
    return "#ERROR!";
  }
}

/**
 * Format a cell value for display according to a number format
 */
export function formatValue(
  value: CellValue,
  format: "general" | "number" | "currency" | "percentage",
): string {
  if (value === null || value === "") return "";
  const num =
    typeof value === "number" ? value : Number.parseFloat(String(value));
  if (!Number.isFinite(num)) return String(value);

  switch (format) {
    case "number":
      return num.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    case "currency":
      return num.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
      });
    case "percentage":
      return `${(num * 100).toFixed(2)}%`;
    default:
      return String(value);
  }
}

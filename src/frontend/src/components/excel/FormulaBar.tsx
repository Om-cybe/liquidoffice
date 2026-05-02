import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

interface FormulaBarProps {
  cellRef: string;
  value: string;
  onChange: (v: string) => void;
  onCommit: () => void;
  onCancel: () => void;
}

export function FormulaBar({
  cellRef,
  value,
  onChange,
  onCommit,
  onCancel,
}: FormulaBarProps) {
  return (
    <div
      className="flex items-center gap-2 px-3 py-1.5 border-b border-white/5"
      data-ocid="excel.formula_bar"
    >
      {/* Cell reference box */}
      <div
        className={cn(
          "flex items-center justify-center min-w-[56px] px-2 py-1 rounded-md",
          "glass-dark border border-white/10 text-xs font-mono text-foreground/70",
        )}
        data-ocid="excel.cell_ref"
      >
        {cellRef || "—"}
      </div>

      <ChevronRight size={13} className="text-foreground/25 shrink-0" />

      {/* Formula input */}
      <div className="flex-1 relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onCommit();
            }
            if (e.key === "Escape") {
              e.preventDefault();
              onCancel();
            }
          }}
          className={cn(
            "w-full px-3 py-1.5 rounded-lg text-sm font-mono",
            "bg-white/5 border border-white/10 text-foreground/85",
            "focus:outline-none focus:border-green-500/50 focus:bg-white/8",
            "transition-smooth placeholder:text-foreground/25",
          )}
          placeholder="Enter value or formula (= to start)"
          spellCheck={false}
          data-ocid="excel.formula_input"
        />
      </div>
    </div>
  );
}

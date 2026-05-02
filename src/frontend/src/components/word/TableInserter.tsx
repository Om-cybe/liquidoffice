import { GlassPanel } from "@/components/GlassPanel";
import { useState } from "react";

interface TableInserterProps {
  onInsert: (rows: number, cols: number) => void;
  onClose: () => void;
}

export function TableInserter({ onInsert, onClose }: TableInserterProps) {
  const [hovered, setHovered] = useState({ rows: 0, cols: 0 });
  const MAX = 8;

  function handleClick() {
    if (hovered.rows > 0 && hovered.cols > 0) {
      onInsert(hovered.rows, hovered.cols);
      onClose();
    }
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click is standard modal UX
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-32"
      style={{ background: "rgba(0,0,0,0.4)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      data-ocid="table-inserter.dialog"
    >
      <GlassPanel variant="elevated" className="p-5 min-w-[280px]">
        <p className="text-sm font-medium text-foreground/80 mb-3">
          {hovered.rows > 0
            ? `${hovered.rows} \u00d7 ${hovered.cols} table`
            : "Hover to pick table size"}
        </p>
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: grid picker uses mouse-hover selection */}
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${MAX}, 1fr)` }}
          onClick={handleClick}
          data-ocid="table-inserter.canvas_target"
        >
          {Array.from({ length: MAX * MAX }, (_, i) => {
            const row = Math.floor(i / MAX) + 1;
            const col = (i % MAX) + 1;
            const active = row <= hovered.rows && col <= hovered.cols;
            const cellKey = `cell-${row}-${col}`;
            return (
              <div
                key={cellKey}
                className={
                  active
                    ? "w-7 h-7 rounded border transition-all duration-100 cursor-pointer bg-blue-500/40 border-blue-400/60"
                    : "w-7 h-7 rounded border transition-all duration-100 cursor-pointer bg-white/5 border-white/10 hover:bg-white/10"
                }
                onMouseEnter={() => setHovered({ rows: row, cols: col })}
              />
            );
          })}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full py-1.5 text-sm text-foreground/50 hover:text-foreground transition-smooth"
          data-ocid="table-inserter.cancel_button"
        >
          Cancel
        </button>
      </GlassPanel>
    </div>
  );
}

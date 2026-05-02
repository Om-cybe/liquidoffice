import { cn } from "@/lib/utils";
import { Plus, X } from "lucide-react";
import { useState } from "react";

export interface Sheet {
  id: string;
  name: string;
}

interface SheetTabsProps {
  sheets: Sheet[];
  activeId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
}

export function SheetTabs({
  sheets,
  activeId,
  onSelect,
  onAdd,
  onDelete,
  onRename,
}: SheetTabsProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  function startEdit(id: string, name: string) {
    setEditingId(id);
    setEditName(name);
  }

  function commitEdit() {
    if (editingId && editName.trim()) {
      onRename(editingId, editName.trim());
    }
    setEditingId(null);
  }

  return (
    <div
      className="flex items-end gap-1 px-4 pt-1 border-t border-white/5 overflow-x-auto"
      data-ocid="excel.sheet_tabs"
    >
      {sheets.map((sheet, idx) => (
        <div
          key={sheet.id}
          className={cn(
            "group flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg text-xs font-medium",
            "transition-smooth select-none cursor-pointer min-w-[80px] max-w-[140px]",
            sheet.id === activeId
              ? "bg-white/12 border border-b-0 border-white/15 text-foreground/90"
              : "text-foreground/45 hover:text-foreground/70 hover:bg-white/6",
          )}
          onClick={() => onSelect(sheet.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") onSelect(sheet.id);
          }}
          onDoubleClick={() => startEdit(sheet.id, sheet.name)}
          role="tab"
          tabIndex={0}
          aria-selected={sheet.id === activeId}
          data-ocid={`excel.sheet_tab.${idx + 1}`}
        >
          {editingId === sheet.id ? (
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={commitEdit}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitEdit();
                if (e.key === "Escape") setEditingId(null);
              }}
              className="w-full bg-transparent border-none outline-none text-xs font-medium text-foreground/90"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="truncate flex-1">{sheet.name}</span>
          )}
          {sheets.length > 1 && (
            <button
              type="button"
              aria-label="Delete sheet"
              className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-smooth rounded p-0.5"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(sheet.id);
              }}
              data-ocid={`excel.delete_sheet.${idx + 1}`}
            >
              <X size={10} />
            </button>
          )}
        </div>
      ))}

      <button
        type="button"
        aria-label="Add sheet"
        className="flex items-center gap-1 px-2 py-1.5 rounded-t-lg text-foreground/35 hover:text-green-400 hover:bg-white/6 transition-smooth text-xs"
        onClick={onAdd}
        data-ocid="excel.add_sheet_button"
      >
        <Plus size={12} />
      </button>
    </div>
  );
}

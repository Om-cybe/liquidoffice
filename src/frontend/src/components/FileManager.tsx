import {
  deleteFile,
  exportFileAsDownload,
  importFileFromDisk,
  listFiles,
  saveFile,
} from "@/lib/fileStorage";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import type { AppFile, ToolType } from "@/store/useAppStore";
import {
  Download,
  FileText,
  FolderOpen,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { GlassPanel } from "./GlassPanel";

interface FileManagerProps {
  open: boolean;
  onClose: () => void;
  tool: ToolType;
}

const TOOL_LABELS: Record<ToolType, string> = {
  word: "Word Document",
  excel: "Spreadsheet",
  powerpoint: "Presentation",
  pdf: "PDF Document",
};

const DEFAULT_CONTENT: Record<ToolType, string> = {
  word: "<h1>New Document</h1><p>Start writing here...</p>",
  excel: JSON.stringify({
    rows: [
      ["Header 1", "Header 2", "Header 3"],
      ["", "", ""],
    ],
  }),
  powerpoint: JSON.stringify({
    slides: [
      { title: "Slide 1", content: "Add your content here", bg: "#1e1b4b" },
    ],
  }),
  pdf: "<h1>New Document</h1><p>Start writing here...</p>",
};

export function FileManager({ open, onClose, tool }: FileManagerProps) {
  const { currentFile, setCurrentFile, markClean } = useAppStore();
  const [files, setFiles] = useState<AppFile[]>([]);
  const [newName, setNewName] = useState("");
  const [view, setView] = useState<"main" | "new" | "open">("main");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setFiles(listFiles(tool));
      setView("main");
      setNewName("");
      setError("");
    }
  }, [open, tool]);

  if (!open) return null;

  function handleNew() {
    if (!newName.trim()) {
      setError("Please enter a file name");
      return;
    }
    const file = saveFile(newName.trim(), tool, DEFAULT_CONTENT[tool]);
    setCurrentFile(file);
    markClean();
    onClose();
  }

  function handleOpen(file: AppFile) {
    setCurrentFile(file);
    markClean();
    onClose();
  }

  function handleSave() {
    if (!currentFile) return;
    saveFile(
      currentFile.name,
      currentFile.type,
      currentFile.content,
      currentFile.id,
    );
    markClean();
    onClose();
  }

  function handleExport() {
    if (!currentFile) return;
    exportFileAsDownload(currentFile);
    onClose();
  }

  async function handleImport() {
    try {
      const { name, content } = await importFileFromDisk();
      const file = saveFile(name, tool, content);
      setCurrentFile(file);
      markClean();
      onClose();
    } catch {
      // cancelled
    }
  }

  function handleDelete(id: string) {
    deleteFile(id);
    if (currentFile?.id === id) setCurrentFile(null);
    setFiles(listFiles(tool));
  }

  return (
    <dialog
      open
      className="fixed inset-0 z-50 flex items-center justify-center p-4 m-0 w-full h-full max-w-none max-h-none border-0 bg-black/60"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      onClose={onClose}
      data-ocid="filemanager.dialog"
    >
      <GlassPanel variant="elevated" className="w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <h2 className="font-display font-semibold text-lg text-foreground">
            File Manager — {TOOL_LABELS[tool]}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-foreground/50 hover:text-foreground transition-smooth p-1 rounded-lg hover:bg-white/10"
            data-ocid="filemanager.close_button"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {view === "main" && (
            <div className="grid grid-cols-2 gap-3">
              <ActionTile
                icon={<Plus size={20} />}
                label="New File"
                accent="text-primary"
                onClick={() => setView("new")}
                dataOcid="filemanager.new_button"
              />
              <ActionTile
                icon={<FolderOpen size={20} />}
                label="Open"
                accent="text-blue-400"
                onClick={() => setView("open")}
                dataOcid="filemanager.open_button"
              />
              <ActionTile
                icon={<Save size={20} />}
                label="Save"
                accent="text-green-400"
                onClick={handleSave}
                disabled={!currentFile}
                dataOcid="filemanager.save_button"
              />
              <ActionTile
                icon={<Download size={20} />}
                label="Export"
                accent="text-orange-400"
                onClick={handleExport}
                disabled={!currentFile}
                dataOcid="filemanager.export_button"
              />
              <ActionTile
                icon={<Upload size={20} />}
                label="Import"
                accent="text-purple-400"
                onClick={handleImport}
                dataOcid="filemanager.upload_button"
              />
            </div>
          )}

          {view === "new" && (
            <div className="space-y-4">
              <button
                type="button"
                className="text-sm text-foreground/50 hover:text-foreground flex items-center gap-1 transition-smooth"
                onClick={() => setView("main")}
              >
                ← Back
              </button>
              <div className="space-y-2">
                <label
                  htmlFor="new-file-name"
                  className="text-sm font-medium text-foreground/80"
                >
                  File Name
                </label>
                <input
                  id="new-file-name"
                  type="text"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    setError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleNew()}
                  placeholder={`My ${TOOL_LABELS[tool]}`}
                  className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/60 transition-smooth"
                  data-ocid="filemanager.input"
                />
                {error && <p className="text-red-400 text-xs">{error}</p>}
              </div>
              <button
                type="button"
                onClick={handleNew}
                className="w-full py-2.5 bg-primary/80 hover:bg-primary rounded-lg text-primary-foreground font-medium transition-smooth"
                data-ocid="filemanager.submit_button"
              >
                Create File
              </button>
            </div>
          )}

          {view === "open" && (
            <div className="space-y-3">
              <button
                type="button"
                className="text-sm text-foreground/50 hover:text-foreground flex items-center gap-1 transition-smooth"
                onClick={() => setView("main")}
              >
                ← Back
              </button>
              {files.length === 0 ? (
                <div
                  className="text-center py-8 text-foreground/40"
                  data-ocid="filemanager.empty_state"
                >
                  <FileText size={32} className="mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No saved files yet</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {files.map((f, i) => (
                    <div
                      key={f.id}
                      className={cn(
                        "flex items-center justify-between px-3 py-2.5 rounded-lg",
                        "glass-hover cursor-pointer border border-white/5 hover:border-white/15",
                        currentFile?.id === f.id &&
                          "border-primary/40 bg-primary/10",
                      )}
                      data-ocid={`filemanager.item.${i + 1}`}
                    >
                      <button
                        type="button"
                        className="flex-1 text-left text-sm text-foreground/90 font-medium truncate min-w-0"
                        onClick={() => handleOpen(f)}
                      >
                        {f.name}
                        <span className="block text-xs text-foreground/40">
                          {new Date(f.updatedAt).toLocaleDateString()}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label="Delete file"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(f.id);
                        }}
                        className="ml-2 text-foreground/30 hover:text-red-400 transition-smooth p-1 rounded"
                        data-ocid={`filemanager.delete_button.${i + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </GlassPanel>
    </dialog>
  );
}

interface ActionTileProps {
  icon: React.ReactNode;
  label: string;
  accent: string;
  onClick: () => void;
  disabled?: boolean;
  dataOcid?: string;
}

function ActionTile({
  icon,
  label,
  accent,
  onClick,
  disabled,
  dataOcid,
}: ActionTileProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      data-ocid={dataOcid}
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-4 rounded-xl",
        "glass-hover border border-white/10 transition-smooth",
        "disabled:opacity-30 disabled:cursor-not-allowed",
        accent,
      )}
    >
      {icon}
      <span className="text-xs text-foreground/70 font-medium">{label}</span>
    </button>
  );
}

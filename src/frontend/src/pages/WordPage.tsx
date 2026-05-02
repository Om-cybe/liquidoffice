import { FileManager } from "@/components/FileManager";
import { GlassPanel } from "@/components/GlassPanel";
import { DocumentEditor } from "@/components/word/DocumentEditor";
import type { ColumnLayout } from "@/components/word/DocumentEditor";
import { ImageInserter } from "@/components/word/ImageInserter";
import { TableInserter } from "@/components/word/TableInserter";
import { WordToolbar } from "@/components/word/WordToolbar";
import type { FormatState } from "@/components/word/WordToolbar";
import {
  exportFileAsDownload,
  importFileFromDisk,
  saveFile,
} from "@/lib/fileStorage";
import { useAppStore } from "@/store/useAppStore";
import {
  Download,
  Edit3,
  FileText,
  FolderOpen,
  Plus,
  Save,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

const INITIAL_CONTENT = `<h1>Welcome to LiquidOffice Writer</h1>
<p>This is your full-featured document editor. Begin writing, or use the toolbar above to format your content.</p>
<h2>Getting Started</h2>
<p>Use the toolbar to apply <strong>bold</strong>, <em>italic</em>, and <u>underline</u> formatting. You can also add headings, lists, tables, and images.</p>
<ul>
  <li>Format text with the Style buttons</li>
  <li>Change layout to 2 or 3 columns</li>
  <li>Insert tables with the visual grid picker</li>
  <li>Embed images from your device</li>
</ul>
<p>Your document is auto-saved every 30 seconds. Use <strong>File &rarr; Export</strong> to download as HTML.</p>`;

function getWordCount(html: string): number {
  const text = html.replace(/<[^>]*>/g, " ");
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function WordPage() {
  const {
    currentFile,
    setCurrentFile,
    updateCurrentContent,
    markClean,
    isDirty,
  } = useAppStore();
  const [fileManagerOpen, setFileManagerOpen] = useState(false);
  const [showTableInserter, setShowTableInserter] = useState(false);
  const [showImageInserter, setShowImageInserter] = useState(false);
  const [columnLayout, setColumnLayout] = useState<ColumnLayout>(1);
  const [wordCount, setWordCount] = useState(0);
  const [formats, setFormats] = useState<FormatState>({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    justifyLeft: true,
    justifyCenter: false,
    justifyRight: false,
    justifyFull: false,
  });
  const editorRef = useRef<HTMLDivElement>(null);
  const autoSaveRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const savedSelectionRef = useRef<Range | null>(null);

  // Init document
  useEffect(() => {
    if (!currentFile) {
      const file = saveFile("Untitled Document", "word", INITIAL_CONTENT);
      setCurrentFile(file);
    }
  }, [currentFile, setCurrentFile]);

  // Load content when file changes (intentionally keyed by id only to avoid re-loading on keystroke)
  // biome-ignore lint/correctness/useExhaustiveDependencies: id-only dep is intentional
  useEffect(() => {
    if (editorRef.current && currentFile?.content) {
      editorRef.current.innerHTML = currentFile.content;
      setWordCount(getWordCount(currentFile.content));
    }
  }, [currentFile?.id]);

  // Auto-save every 30 seconds
  useEffect(() => {
    autoSaveRef.current = setInterval(() => {
      const { currentFile: cf, isDirty: dirty } = useAppStore.getState();
      if (cf && dirty) {
        saveFile(cf.name, cf.type, cf.content, cf.id);
        useAppStore.getState().markClean();
      }
    }, 30_000);
    return () => {
      if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    };
  }, []);

  const updateFormats = useCallback(() => {
    setFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikethrough: document.queryCommandState("strikeThrough"),
      justifyLeft: document.queryCommandState("justifyLeft"),
      justifyCenter: document.queryCommandState("justifyCenter"),
      justifyRight: document.queryCommandState("justifyRight"),
      justifyFull: document.queryCommandState("justifyFull"),
    });
  }, []);

  function execFormat(cmd: string, value?: string) {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    updateFormats();
    syncContent();
  }

  function syncContent() {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      updateCurrentContent(html);
      setWordCount(getWordCount(html));
    }
  }

  function handleInput() {
    syncContent();
    updateFormats();
  }

  function handleSave() {
    if (currentFile) {
      saveFile(
        currentFile.name,
        currentFile.type,
        currentFile.content,
        currentFile.id,
      );
      markClean();
    }
  }

  async function handleNewDocument() {
    const file = saveFile("Untitled Document", "word", INITIAL_CONTENT);
    setCurrentFile(file);
    setColumnLayout(1);
    if (editorRef.current) editorRef.current.innerHTML = INITIAL_CONTENT;
  }

  function handleExport() {
    if (currentFile) exportFileAsDownload(currentFile);
  }

  async function handleImport() {
    try {
      const { name, content } = await importFileFromDisk();
      const file = saveFile(name, "word", content);
      setCurrentFile(file);
      if (editorRef.current) editorRef.current.innerHTML = content;
      setColumnLayout(1);
    } catch {
      // cancelled
    }
  }

  function saveSelection() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedSelectionRef.current = sel.getRangeAt(0).cloneRange();
    }
  }

  function restoreSelection() {
    const range = savedSelectionRef.current;
    if (range) {
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }

  function handleInsertTable(rows: number, cols: number) {
    restoreSelection();
    editorRef.current?.focus();
    const header = Array.from(
      { length: cols },
      (_, i) => `<th>Column ${i + 1}</th>`,
    ).join("");
    const row = Array.from({ length: cols }, () => "<td>&nbsp;</td>").join("");
    const bodyRows = Array.from(
      { length: rows - 1 },
      () => `<tr>${row}</tr>`,
    ).join("");
    const html = `<table><thead><tr>${header}</tr></thead><tbody>${bodyRows}</tbody></table><p></p>`;
    document.execCommand("insertHTML", false, html);
    syncContent();
  }

  function handleInsertImage(src: string, alt?: string) {
    restoreSelection();
    editorRef.current?.focus();
    document.execCommand(
      "insertHTML",
      false,
      `<img src="${src}" alt="${alt ?? ""}" />`,
    );
    syncContent();
  }

  function handleInsertLink() {
    saveSelection();
    const url = window.prompt("Enter URL:");
    if (url) {
      restoreSelection();
      editorRef.current?.focus();
      document.execCommand("createLink", false, url);
      syncContent();
    }
  }

  function handleInsertHR() {
    editorRef.current?.focus();
    document.execCommand("insertHTML", false, "<hr/><p></p>");
    syncContent();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="flex-1 flex flex-col min-h-0 overflow-hidden"
      data-ocid="word.page"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/8 shrink-0">
        <div className="flex items-center gap-2.5">
          <FileText size={18} className="text-blue-400" />
          <span className="font-medium text-sm text-foreground/90 max-w-[200px] truncate">
            {currentFile?.name ?? "New Document"}
          </span>
          {isDirty && (
            <span
              className="flex items-center gap-1 text-xs text-orange-400/80"
              title="Unsaved changes (auto-saves every 30s)"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 inline-block" />
              Unsaved
            </span>
          )}
        </div>

        {/* File action buttons */}
        <div
          className="flex items-center gap-1"
          data-ocid="word.file_actions.panel"
        >
          <FileActionBtn
            icon={<Plus size={13} />}
            label="New"
            onClick={handleNewDocument}
            ocid="word.new_button"
          />
          <FileActionBtn
            icon={<FolderOpen size={13} />}
            label="Open"
            onClick={() => setFileManagerOpen(true)}
            ocid="word.open_button"
          />
          <FileActionBtn
            icon={<Save size={13} />}
            label="Save"
            onClick={handleSave}
            ocid="word.save_button"
            highlighted
          />
          <FileActionBtn
            icon={<Download size={13} />}
            label="Export"
            onClick={handleExport}
            ocid="word.export_button"
          />
          <FileActionBtn
            icon={<Upload size={13} />}
            label="Import"
            onClick={handleImport}
            ocid="word.import_button"
          />
        </div>
      </div>

      {/* Toolbar */}
      <GlassPanel
        variant="dark"
        className="rounded-none border-x-0 border-t-0 border-b border-white/8 shrink-0"
      >
        <WordToolbar
          formats={formats}
          columnLayout={columnLayout}
          onExecFormat={execFormat}
          onInsertTable={() => {
            saveSelection();
            setShowTableInserter(true);
          }}
          onInsertImage={() => {
            saveSelection();
            setShowImageInserter(true);
          }}
          onInsertLink={handleInsertLink}
          onInsertHR={handleInsertHR}
          onColumnChange={setColumnLayout}
          onUndo={() => execFormat("undo")}
          onRedo={() => execFormat("redo")}
        />
      </GlassPanel>

      {/* Document canvas area */}
      <div
        className="flex-1 overflow-y-auto py-8 px-4"
        style={{ background: "rgba(12, 10, 30, 0.6)" }}
        data-ocid="word.editor_area"
      >
        <DocumentEditor
          ref={editorRef}
          columnLayout={columnLayout}
          onInput={handleInput}
          onSelectionChange={updateFormats}
        />
      </div>

      {/* Status bar */}
      <div
        className="flex items-center justify-between px-4 py-1.5 border-t border-white/8 text-xs text-foreground/40 shrink-0"
        style={{ background: "rgba(12,10,30,0.7)" }}
        data-ocid="word.status_bar"
      >
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Edit3 size={11} />
            {wordCount.toLocaleString()} {wordCount === 1 ? "word" : "words"}
          </span>
          <span>
            {columnLayout} column{columnLayout > 1 ? "s" : ""}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {currentFile && (
            <span>
              Last saved: {new Date(currentFile.updatedAt).toLocaleTimeString()}
            </span>
          )}
          <span className="text-foreground/25">Auto-save: 30s</span>
        </div>
      </div>

      {/* Modals */}
      {showTableInserter && (
        <TableInserter
          onInsert={handleInsertTable}
          onClose={() => setShowTableInserter(false)}
        />
      )}
      {showImageInserter && (
        <ImageInserter
          onInsert={handleInsertImage}
          onClose={() => setShowImageInserter(false)}
        />
      )}
      <FileManager
        open={fileManagerOpen}
        tool="word"
        onClose={() => setFileManagerOpen(false)}
      />
    </motion.div>
  );
}

function FileActionBtn({
  icon,
  label,
  onClick,
  ocid,
  highlighted,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  ocid?: string;
  highlighted?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-ocid={ocid}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-smooth ${
        highlighted
          ? "bg-blue-500/25 hover:bg-blue-500/40 text-blue-300"
          : "text-foreground/60 hover:text-foreground hover:bg-white/8"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

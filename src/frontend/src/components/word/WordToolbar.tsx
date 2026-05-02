import { cn } from "@/lib/utils";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Columns,
  ImageIcon,
  Italic,
  Link,
  List,
  ListOrdered,
  Minus,
  Redo2,
  Strikethrough,
  TableIcon,
  Type,
  Underline,
  Undo2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ColumnLayout } from "./DocumentEditor";

export interface FormatState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  justifyLeft: boolean;
  justifyCenter: boolean;
  justifyRight: boolean;
  justifyFull: boolean;
}

interface WordToolbarProps {
  formats: FormatState;
  columnLayout: ColumnLayout;
  onExecFormat: (cmd: string, value?: string) => void;
  onInsertTable: () => void;
  onInsertImage: () => void;
  onInsertLink: () => void;
  onInsertHR: () => void;
  onColumnChange: (cols: ColumnLayout) => void;
  onUndo: () => void;
  onRedo: () => void;
}

const HEADING_OPTIONS = [
  { label: "Normal text", tag: "p", cls: "text-sm" },
  { label: "Heading 1", tag: "h1", cls: "text-xl font-bold" },
  { label: "Heading 2", tag: "h2", cls: "text-lg font-bold" },
  { label: "Heading 3", tag: "h3", cls: "text-base font-semibold" },
];

const FONT_FAMILIES = [
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
  { label: "Helvetica", value: "Helvetica, sans-serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
  { label: "Verdana", value: "Verdana, sans-serif" },
];

const FONT_SIZES = [
  "10",
  "11",
  "12",
  "14",
  "16",
  "18",
  "20",
  "24",
  "28",
  "32",
  "36",
  "48",
];

export function WordToolbar({
  formats,
  columnLayout,
  onExecFormat,
  onInsertTable,
  onInsertImage,
  onInsertLink,
  onInsertHR,
  onColumnChange,
  onUndo,
  onRedo,
}: WordToolbarProps) {
  const [headingOpen, setHeadingOpen] = useState(false);
  const [fontOpen, setFontOpen] = useState(false);
  const [sizeOpen, setSizeOpen] = useState(false);
  const [insertOpen, setInsertOpen] = useState(false);
  const [colOpen, setColOpen] = useState(false);
  const headingRef = useRef<HTMLDivElement>(null);
  const fontRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLDivElement>(null);
  const insertRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (headingRef.current && !headingRef.current.contains(e.target as Node))
        setHeadingOpen(false);
      if (fontRef.current && !fontRef.current.contains(e.target as Node))
        setFontOpen(false);
      if (sizeRef.current && !sizeRef.current.contains(e.target as Node))
        setSizeOpen(false);
      if (insertRef.current && !insertRef.current.contains(e.target as Node))
        setInsertOpen(false);
      if (colRef.current && !colRef.current.contains(e.target as Node))
        setColOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function Btn({
    label,
    active,
    onClick,
    ocid,
    children,
    className,
  }: {
    label: string;
    active?: boolean;
    onClick: () => void;
    ocid?: string;
    children: React.ReactNode;
    className?: string;
  }) {
    return (
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        data-ocid={ocid}
        onClick={onClick}
        className={cn(
          "flex items-center justify-center h-8 min-w-[32px] px-1.5 rounded-lg text-sm transition-smooth",
          "text-foreground/70 hover:text-foreground hover:bg-white/10",
          active && "bg-white/15 text-foreground",
          className,
        )}
      >
        {children}
      </button>
    );
  }

  return (
    <div
      className="px-3 py-2 flex flex-wrap items-center gap-1"
      data-ocid="word.toolbar.panel"
    >
      {/* Undo / Redo */}
      <div className="flex items-center gap-0.5 glass-dark rounded-lg px-1 py-0.5 border border-white/10">
        <Btn label="Undo" ocid="word.undo_button" onClick={onUndo}>
          <Undo2 size={15} />
        </Btn>
        <Btn label="Redo" ocid="word.redo_button" onClick={onRedo}>
          <Redo2 size={15} />
        </Btn>
      </div>

      <Separator />

      {/* Heading dropdown */}
      <div
        ref={headingRef}
        className="relative"
        data-ocid="word.heading.select"
      >
        <button
          type="button"
          onClick={() => setHeadingOpen((v) => !v)}
          className={cn(
            "flex items-center gap-1 h-8 px-2.5 glass-dark rounded-lg border border-white/10",
            "text-foreground/80 hover:text-foreground text-sm transition-smooth min-w-[110px] justify-between",
          )}
        >
          <span className="text-xs font-medium truncate">Normal text</span>
          <ChevronDown
            size={12}
            className={cn("transition-smooth", headingOpen && "rotate-180")}
          />
        </button>
        {headingOpen && (
          <DropMenu className="w-44 left-0">
            {HEADING_OPTIONS.map((h) => (
              <DropItem
                key={h.tag}
                onClick={() => {
                  onExecFormat("formatBlock", h.tag);
                  setHeadingOpen(false);
                }}
              >
                <span className={cn(h.cls, "text-foreground")}>{h.label}</span>
              </DropItem>
            ))}
          </DropMenu>
        )}
      </div>

      {/* Font family dropdown */}
      <div ref={fontRef} className="relative" data-ocid="word.font.select">
        <button
          type="button"
          onClick={() => setFontOpen((v) => !v)}
          className={cn(
            "flex items-center gap-1 h-8 px-2.5 glass-dark rounded-lg border border-white/10",
            "text-foreground/80 hover:text-foreground text-sm transition-smooth min-w-[100px] justify-between",
          )}
        >
          <Type size={12} />
          <span className="text-xs font-medium">Font</span>
          <ChevronDown
            size={12}
            className={cn("transition-smooth", fontOpen && "rotate-180")}
          />
        </button>
        {fontOpen && (
          <DropMenu className="w-48 left-0">
            {FONT_FAMILIES.map((f) => (
              <DropItem
                key={f.value}
                onClick={() => {
                  onExecFormat("fontName", f.value);
                  setFontOpen(false);
                }}
              >
                <span
                  style={{ fontFamily: f.value }}
                  className="text-foreground text-sm"
                >
                  {f.label}
                </span>
              </DropItem>
            ))}
          </DropMenu>
        )}
      </div>

      {/* Font size dropdown */}
      <div ref={sizeRef} className="relative" data-ocid="word.fontsize.select">
        <button
          type="button"
          onClick={() => setSizeOpen((v) => !v)}
          className={cn(
            "flex items-center gap-1 h-8 px-2 glass-dark rounded-lg border border-white/10",
            "text-foreground/80 hover:text-foreground text-sm transition-smooth w-16 justify-between",
          )}
        >
          <span className="text-xs">Size</span>
          <ChevronDown
            size={12}
            className={cn("transition-smooth", sizeOpen && "rotate-180")}
          />
        </button>
        {sizeOpen && (
          <DropMenu className="w-20 left-0 max-h-48 overflow-y-auto">
            {FONT_SIZES.map((s) => (
              <DropItem
                key={s}
                onClick={() => {
                  onExecFormat("fontSize", s);
                  setSizeOpen(false);
                }}
              >
                <span className="text-sm text-foreground">{s}pt</span>
              </DropItem>
            ))}
          </DropMenu>
        )}
      </div>

      <Separator />

      {/* Style group */}
      <div className="flex items-center gap-0.5 glass-dark rounded-lg px-1 py-0.5 border border-white/10">
        <Btn
          label="Bold"
          active={formats.bold}
          ocid="word.bold_button"
          onClick={() => onExecFormat("bold")}
        >
          <Bold size={14} />
        </Btn>
        <Btn
          label="Italic"
          active={formats.italic}
          ocid="word.italic_button"
          onClick={() => onExecFormat("italic")}
        >
          <Italic size={14} />
        </Btn>
        <Btn
          label="Underline"
          active={formats.underline}
          ocid="word.underline_button"
          onClick={() => onExecFormat("underline")}
        >
          <Underline size={14} />
        </Btn>
        <Btn
          label="Strikethrough"
          active={formats.strikethrough}
          ocid="word.strikethrough_button"
          onClick={() => onExecFormat("strikeThrough")}
        >
          <Strikethrough size={14} />
        </Btn>
      </div>

      <Separator />

      {/* Alignment group */}
      <div className="flex items-center gap-0.5 glass-dark rounded-lg px-1 py-0.5 border border-white/10">
        <Btn
          label="Align Left"
          active={formats.justifyLeft}
          ocid="word.align_left_button"
          onClick={() => onExecFormat("justifyLeft")}
        >
          <AlignLeft size={14} />
        </Btn>
        <Btn
          label="Align Center"
          active={formats.justifyCenter}
          ocid="word.align_center_button"
          onClick={() => onExecFormat("justifyCenter")}
        >
          <AlignCenter size={14} />
        </Btn>
        <Btn
          label="Align Right"
          active={formats.justifyRight}
          ocid="word.align_right_button"
          onClick={() => onExecFormat("justifyRight")}
        >
          <AlignRight size={14} />
        </Btn>
        <Btn
          label="Justify"
          active={formats.justifyFull}
          ocid="word.justify_button"
          onClick={() => onExecFormat("justifyFull")}
        >
          <AlignJustify size={14} />
        </Btn>
      </div>

      <Separator />

      {/* List group */}
      <div className="flex items-center gap-0.5 glass-dark rounded-lg px-1 py-0.5 border border-white/10">
        <Btn
          label="Bullet List"
          ocid="word.bullet_list_button"
          onClick={() => onExecFormat("insertUnorderedList")}
        >
          <List size={14} />
        </Btn>
        <Btn
          label="Numbered List"
          ocid="word.ordered_list_button"
          onClick={() => onExecFormat("insertOrderedList")}
        >
          <ListOrdered size={14} />
        </Btn>
      </div>

      <Separator />

      {/* Insert dropdown */}
      <div ref={insertRef} className="relative" data-ocid="word.insert.select">
        <button
          type="button"
          onClick={() => setInsertOpen((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 h-8 px-2.5 glass-dark rounded-lg border border-white/10",
            "text-foreground/80 hover:text-foreground text-xs transition-smooth",
          )}
          data-ocid="word.insert_button"
        >
          Insert
          <ChevronDown
            size={11}
            className={cn("transition-smooth", insertOpen && "rotate-180")}
          />
        </button>
        {insertOpen && (
          <DropMenu className="w-44 left-0">
            <DropItem
              onClick={() => {
                onInsertTable();
                setInsertOpen(false);
              }}
            >
              <TableIcon size={14} className="text-foreground/60" />
              <span className="text-sm text-foreground">Table</span>
            </DropItem>
            <DropItem
              onClick={() => {
                onInsertImage();
                setInsertOpen(false);
              }}
            >
              <ImageIcon size={14} className="text-foreground/60" />
              <span className="text-sm text-foreground">Image</span>
            </DropItem>
            <DropItem
              onClick={() => {
                onInsertLink();
                setInsertOpen(false);
              }}
            >
              <Link size={14} className="text-foreground/60" />
              <span className="text-sm text-foreground">Link</span>
            </DropItem>
            <DropItem
              onClick={() => {
                onInsertHR();
                setInsertOpen(false);
              }}
            >
              <Minus size={14} className="text-foreground/60" />
              <span className="text-sm text-foreground">Horizontal Rule</span>
            </DropItem>
          </DropMenu>
        )}
      </div>

      <Separator />

      {/* Column layout */}
      <div ref={colRef} className="relative" data-ocid="word.columns.select">
        <button
          type="button"
          onClick={() => setColOpen((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 h-8 px-2.5 glass-dark rounded-lg border border-white/10",
            "text-foreground/80 hover:text-foreground text-xs transition-smooth",
          )}
          data-ocid="word.columns_button"
        >
          <Columns size={13} />
          {columnLayout === 1
            ? "1 Col"
            : columnLayout === 2
              ? "2 Col"
              : "3 Col"}
          <ChevronDown
            size={11}
            className={cn("transition-smooth", colOpen && "rotate-180")}
          />
        </button>
        {colOpen && (
          <DropMenu className="w-36 left-0">
            {([1, 2, 3] as ColumnLayout[]).map((n) => (
              <DropItem
                key={n}
                onClick={() => {
                  onColumnChange(n);
                  setColOpen(false);
                }}
              >
                <span
                  className={cn(
                    "text-sm text-foreground",
                    columnLayout === n && "font-semibold text-primary",
                  )}
                >
                  {n} Column{n > 1 ? "s" : ""}
                </span>
              </DropItem>
            ))}
          </DropMenu>
        )}
      </div>
    </div>
  );
}

function Separator() {
  return <div className="w-px h-6 bg-white/10 mx-0.5 shrink-0" />;
}

function DropMenu({
  children,
  className,
}: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "absolute top-full mt-1 z-50 glass-dark rounded-xl border border-white/15 shadow-2xl py-1",
        className,
      )}
    >
      {children}
    </div>
  );
}

function DropItem({
  children,
  onClick,
}: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 transition-smooth text-left"
    >
      {children}
    </button>
  );
}

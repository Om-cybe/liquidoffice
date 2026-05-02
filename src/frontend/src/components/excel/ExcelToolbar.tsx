import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/components/Toolbar";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Download,
  FilePlus,
  FolderOpen,
  Highlighter,
  Italic,
  Palette,
  Save,
  Upload,
} from "lucide-react";

export interface CellFormatting {
  bold: boolean;
  italic: boolean;
  align: "left" | "center" | "right";
  textColor: string;
  bgColor: string;
  numberFormat: "general" | "number" | "currency" | "percentage";
  fontSize: number;
}

interface ExcelToolbarProps {
  formatting: CellFormatting;
  onFormat: (update: Partial<CellFormatting>) => void;
  onNew: () => void;
  onSave: () => void;
  onOpen: () => void;
  onExportCsv: () => void;
  onImportCsv: () => void;
  isDirty: boolean;
}

const FONT_SIZES = [8, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32];
const NUMBER_FORMATS: Array<{
  label: string;
  value: CellFormatting["numberFormat"];
}> = [
  { label: "General", value: "general" },
  { label: "Number", value: "number" },
  { label: "Currency", value: "currency" },
  { label: "Percent", value: "percentage" },
];

export function ExcelToolbar({
  formatting,
  onFormat,
  onNew,
  onSave,
  onOpen,
  onExportCsv,
  onImportCsv,
  isDirty,
}: ExcelToolbarProps) {
  return (
    <div
      className="px-3 py-2 flex flex-wrap gap-2 border-b border-white/5"
      data-ocid="excel.toolbar"
    >
      {/* File operations */}
      <Toolbar>
        <ToolbarGroup>
          <ToolbarButton
            label="New spreadsheet"
            onClick={onNew}
            data-ocid="excel.new_button"
          >
            <FilePlus size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Open file"
            onClick={onOpen}
            data-ocid="excel.open_button"
          >
            <FolderOpen size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Save"
            onClick={onSave}
            active={isDirty}
            data-ocid="excel.save_toolbar_button"
          >
            <Save size={15} />
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarGroup>
          <ToolbarButton
            label="Export as CSV"
            onClick={onExportCsv}
            data-ocid="excel.export_csv_button"
          >
            <Download size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Import CSV"
            onClick={onImportCsv}
            data-ocid="excel.import_csv_button"
          >
            <Upload size={15} />
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>

      {/* Formatting */}
      <Toolbar>
        {/* Font size */}
        <select
          value={formatting.fontSize}
          onChange={(e) => onFormat({ fontSize: Number(e.target.value) })}
          className="h-8 px-2 rounded-lg bg-white/8 border border-white/10 text-xs text-foreground/80 focus:outline-none focus:border-green-500/40 transition-smooth"
          aria-label="Font size"
          data-ocid="excel.font_size_select"
        >
          {FONT_SIZES.map((s) => (
            <option key={s} value={s} className="bg-[#1a1a2e]">
              {s}
            </option>
          ))}
        </select>

        <ToolbarSeparator />

        <ToolbarGroup>
          <ToolbarButton
            label="Bold"
            active={formatting.bold}
            onClick={() => onFormat({ bold: !formatting.bold })}
            data-ocid="excel.bold_button"
          >
            <Bold size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Italic"
            active={formatting.italic}
            onClick={() => onFormat({ italic: !formatting.italic })}
            data-ocid="excel.italic_button"
          >
            <Italic size={15} />
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarSeparator />

        <ToolbarGroup>
          <ToolbarButton
            label="Align left"
            active={formatting.align === "left"}
            onClick={() => onFormat({ align: "left" })}
            data-ocid="excel.align_left_button"
          >
            <AlignLeft size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Align center"
            active={formatting.align === "center"}
            onClick={() => onFormat({ align: "center" })}
            data-ocid="excel.align_center_button"
          >
            <AlignCenter size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Align right"
            active={formatting.align === "right"}
            onClick={() => onFormat({ align: "right" })}
            data-ocid="excel.align_right_button"
          >
            <AlignRight size={15} />
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarSeparator />

        {/* Text color */}
        <div className="relative flex items-center">
          <label
            className="flex items-center gap-1 h-8 px-2 rounded-lg hover:bg-white/10 cursor-pointer transition-smooth"
            aria-label="Text color"
          >
            <Palette size={14} className="text-foreground/60" />
            <input
              type="color"
              value={formatting.textColor || "#e2e8f0"}
              onChange={(e) => onFormat({ textColor: e.target.value })}
              className="w-0 h-0 opacity-0 absolute"
              aria-label="Pick text color"
              data-ocid="excel.text_color_input"
            />
            <span
              className="w-3 h-3 rounded-sm border border-white/20"
              style={{ background: formatting.textColor || "#e2e8f0" }}
            />
          </label>
        </div>

        {/* Background color */}
        <div className="relative flex items-center">
          <label
            className="flex items-center gap-1 h-8 px-2 rounded-lg hover:bg-white/10 cursor-pointer transition-smooth"
            aria-label="Background color"
          >
            <Highlighter size={14} className="text-foreground/60" />
            <input
              type="color"
              value={formatting.bgColor || "#ffffff"}
              onChange={(e) => onFormat({ bgColor: e.target.value })}
              className="w-0 h-0 opacity-0 absolute"
              aria-label="Pick background color"
              data-ocid="excel.bg_color_input"
            />
            <span
              className="w-3 h-3 rounded-sm border border-white/20"
              style={{ background: formatting.bgColor || "transparent" }}
            />
          </label>
        </div>

        <ToolbarSeparator />

        {/* Number format */}
        <select
          value={formatting.numberFormat}
          onChange={(e) =>
            onFormat({
              numberFormat: e.target.value as CellFormatting["numberFormat"],
            })
          }
          className="h-8 px-2 rounded-lg bg-white/8 border border-white/10 text-xs text-foreground/80 focus:outline-none focus:border-green-500/40 transition-smooth"
          aria-label="Number format"
          data-ocid="excel.number_format_select"
        >
          {NUMBER_FORMATS.map((f) => (
            <option key={f.value} value={f.value} className="bg-[#1a1a2e]">
              {f.label}
            </option>
          ))}
        </select>
      </Toolbar>
    </div>
  );
}

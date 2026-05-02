import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/components/Toolbar";
import { cn } from "@/lib/utils";
import {
  AlignHorizontalJustifyCenter,
  ChevronLeft,
  ChevronRight,
  Expand,
  FolderOpen,
  Maximize2,
  Minimize2,
  Printer,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useRef } from "react";

export type FitMode = "page" | "width" | "custom";

interface PdfToolbarProps {
  fileName: string | null;
  zoom: number;
  fitMode: FitMode;
  page: number;
  totalPages: number;
  isFullscreen: boolean;
  onOpenFile: (file: File) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitWidth: () => void;
  onFitPage: () => void;
  onPagePrev: () => void;
  onPageNext: () => void;
  onPageInput: (page: number) => void;
  onFullscreen: () => void;
  onPrint: () => void;
}

export function PdfToolbar({
  fileName,
  zoom,
  fitMode,
  page,
  totalPages,
  isFullscreen,
  onOpenFile,
  onZoomIn,
  onZoomOut,
  onFitWidth,
  onFitPage,
  onPagePrev,
  onPageNext,
  onPageInput,
  onFullscreen,
  onPrint,
}: PdfToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onOpenFile(file);
    e.target.value = "";
  }

  function handlePageKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      const val = Number.parseInt((e.target as HTMLInputElement).value, 10);
      if (!Number.isNaN(val) && val >= 1 && val <= totalPages) {
        onPageInput(val);
      }
    }
  }

  return (
    <div
      className="px-4 py-2.5 flex items-center gap-3 border-b border-white/5"
      data-ocid="pdf.toolbar"
    >
      <Toolbar className="flex-1 flex-wrap">
        {/* File controls */}
        <ToolbarGroup>
          <ToolbarButton
            label="Open PDF file"
            onClick={() => inputRef.current?.click()}
            data-ocid="pdf.open_button"
          >
            <FolderOpen size={15} />
          </ToolbarButton>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
          <ToolbarButton
            label="Print"
            onClick={onPrint}
            data-ocid="pdf.print_button"
          >
            <Printer size={15} />
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarSeparator />

        {/* Zoom controls */}
        <ToolbarGroup>
          <ToolbarButton
            label="Zoom out"
            onClick={onZoomOut}
            data-ocid="pdf.zoom_out_button"
          >
            <ZoomOut size={15} />
          </ToolbarButton>
          <span
            className={cn(
              "text-xs font-mono w-12 text-center px-1 py-0.5 rounded",
              "text-foreground/60 select-none",
            )}
          >
            {fitMode === "custom"
              ? `${zoom}%`
              : fitMode === "width"
                ? "Width"
                : "Page"}
          </span>
          <ToolbarButton
            label="Zoom in"
            onClick={onZoomIn}
            data-ocid="pdf.zoom_in_button"
          >
            <ZoomIn size={15} />
          </ToolbarButton>
        </ToolbarGroup>

        <ToolbarSeparator />

        {/* Fit controls */}
        <ToolbarGroup>
          <ToolbarButton
            label="Fit to width"
            active={fitMode === "width"}
            onClick={onFitWidth}
            data-ocid="pdf.fit_width_button"
          >
            <AlignHorizontalJustifyCenter size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Fit to page"
            active={fitMode === "page"}
            onClick={onFitPage}
            data-ocid="pdf.fit_page_button"
          >
            <Expand size={15} />
          </ToolbarButton>
        </ToolbarGroup>

        {/* Page navigation (only if we have a PDF loaded and page count known) */}
        {totalPages > 0 && (
          <>
            <ToolbarSeparator />
            <ToolbarGroup>
              <ToolbarButton
                label="Previous page"
                onClick={onPagePrev}
                disabled={page <= 1}
                data-ocid="pdf.page_prev_button"
              >
                <ChevronLeft size={15} />
              </ToolbarButton>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  defaultValue={page}
                  key={page}
                  onKeyDown={handlePageKeyDown}
                  className={cn(
                    "w-10 text-center text-xs bg-white/10 border border-white/20 rounded px-1 py-0.5",
                    "text-foreground/80 focus:outline-none focus:border-red-400/60",
                  )}
                  data-ocid="pdf.page_input"
                />
                <span className="text-xs text-foreground/40">
                  / {totalPages}
                </span>
              </div>
              <ToolbarButton
                label="Next page"
                onClick={onPageNext}
                disabled={page >= totalPages}
                data-ocid="pdf.page_next_button"
              >
                <ChevronRight size={15} />
              </ToolbarButton>
            </ToolbarGroup>
          </>
        )}

        <ToolbarSeparator />

        {/* Fullscreen */}
        <ToolbarGroup>
          <ToolbarButton
            label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            onClick={onFullscreen}
            data-ocid="pdf.fullscreen_button"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>

      {/* File name display */}
      {fileName && (
        <span className="hidden md:block text-sm text-foreground/50 truncate max-w-48 shrink-0 min-w-0">
          {fileName}
        </span>
      )}
    </div>
  );
}

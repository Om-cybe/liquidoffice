import { GlassPanel } from "@/components/GlassPanel";
import { cn } from "@/lib/utils";
import { useCallback } from "react";
import type { FitMode } from "./PdfToolbar";

interface PdfViewerProps {
  objectUrl: string;
  zoom: number;
  fitMode: FitMode;
  className?: string;
}

/**
 * Renders a PDF using the browser's native <embed> element.
 * objectUrl is used as the React key so the embed remounts when the file changes.
 */
export function PdfViewer({
  objectUrl,
  zoom,
  fitMode,
  className,
}: PdfViewerProps) {
  const embedStyle = useCallback((): React.CSSProperties => {
    if (fitMode === "width" || fitMode === "page") {
      return { width: "100%", height: "100%" };
    }
    // custom zoom
    const scale = zoom / 100;
    return {
      width: `${100 / scale}%`,
      height: `${100 / scale}%`,
      transform: `scale(${scale})`,
      transformOrigin: "top left",
    };
  }, [fitMode, zoom]);

  return (
    <GlassPanel
      variant="dark"
      className={cn("flex-1 overflow-hidden relative", className)}
      data-ocid="pdf.viewer"
    >
      <div className="absolute inset-0 overflow-auto">
        <embed
          key={objectUrl}
          src={objectUrl}
          type="application/pdf"
          title="PDF Document"
          style={embedStyle()}
          className="border-none block"
          data-ocid="pdf.canvas_target"
        />
      </div>
    </GlassPanel>
  );
}

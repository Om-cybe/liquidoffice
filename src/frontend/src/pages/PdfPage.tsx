import { PdfDropZone } from "@/components/pdf/PdfDropZone";
import { type FitMode, PdfToolbar } from "@/components/pdf/PdfToolbar";
import { PdfViewer } from "@/components/pdf/PdfViewer";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { Clock, FileText, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

interface RecentPdf {
  id: string;
  name: string;
  openedAt: number;
}

const RECENT_PDFS_KEY = "liquidoffice-recent-pdfs";

function loadRecentPdfs(): RecentPdf[] {
  try {
    return JSON.parse(
      localStorage.getItem(RECENT_PDFS_KEY) ?? "[]",
    ) as RecentPdf[];
  } catch {
    return [];
  }
}

function saveRecentPdfs(list: RecentPdf[]) {
  localStorage.setItem(RECENT_PDFS_KEY, JSON.stringify(list.slice(0, 8)));
}

export function PdfPage() {
  const { setCurrentTool } = useAppStore();
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [fitMode, setFitMode] = useState<FitMode>("width");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [recentPdfs, setRecentPdfs] = useState<RecentPdf[]>(loadRecentPdfs);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevUrlRef = useRef<string | null>(null);

  useEffect(() => {
    setCurrentTool("pdf");
  }, [setCurrentTool]);

  // Cleanup old object URLs
  useEffect(() => {
    return () => {
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    };
  }, []);

  // Fullscreen change listener
  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  const openFile = useCallback((file: File) => {
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    const url = URL.createObjectURL(file);
    prevUrlRef.current = url;
    setObjectUrl(url);
    setFileName(file.name);
    setPage(1);
    setTotalPages(0);
    setFitMode("width");
    setZoom(100);

    // Track in recents (name only, no content)
    const entry: RecentPdf = {
      id: `${file.name}-${file.lastModified}`,
      name: file.name,
      openedAt: Date.now(),
    };
    setRecentPdfs((prev) => {
      const updated = [entry, ...prev.filter((r) => r.id !== entry.id)].slice(
        0,
        8,
      );
      saveRecentPdfs(updated);
      return updated;
    });
  }, []);

  function handleZoomIn() {
    setFitMode("custom");
    setZoom((z) => Math.min(200, z + 10));
  }

  function handleZoomOut() {
    setFitMode("custom");
    setZoom((z) => Math.max(50, z - 10));
  }

  function handleFitWidth() {
    setFitMode("width");
    setZoom(100);
  }

  function handleFitPage() {
    setFitMode("page");
    setZoom(100);
  }

  function handlePagePrev() {
    setPage((p) => Math.max(1, p - 1));
  }

  function handlePageNext() {
    setPage((p) => (totalPages > 0 ? Math.min(totalPages, p + 1) : p + 1));
  }

  function handleFullscreen() {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  }

  function handlePrint() {
    if (!objectUrl) return;
    // Open in new tab and print
    const printWindow = window.open(objectUrl, "_blank");
    printWindow?.addEventListener("load", () => printWindow.print());
  }

  function removeRecent(id: string) {
    setRecentPdfs((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      saveRecentPdfs(updated);
      return updated;
    });
  }

  const hasFile = !!objectUrl;

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex-1 flex flex-col min-h-0"
      data-ocid="pdf.page"
    >
      {/* Glassmorphism toolbar */}
      <PdfToolbar
        fileName={fileName}
        zoom={zoom}
        fitMode={fitMode}
        page={page}
        totalPages={totalPages}
        isFullscreen={isFullscreen}
        onOpenFile={openFile}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onFitWidth={handleFitWidth}
        onFitPage={handleFitPage}
        onPagePrev={handlePagePrev}
        onPageNext={handlePageNext}
        onPageInput={setPage}
        onFullscreen={handleFullscreen}
        onPrint={handlePrint}
      />

      {/* Main content area */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* PDF area */}
        <div
          className={cn(
            "flex-1 flex flex-col min-h-0 overflow-hidden transition-smooth",
            hasFile ? "p-4" : "p-0",
          )}
        >
          <AnimatePresence mode="wait">
            {hasFile ? (
              <motion.div
                key="viewer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col min-h-0"
              >
                <PdfViewer
                  objectUrl={objectUrl}
                  zoom={zoom}
                  fitMode={fitMode}
                  className="flex-1 min-h-0"
                />
              </motion.div>
            ) : (
              <motion.div
                key="dropzone"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex-1 flex flex-col min-h-0"
              >
                <PdfDropZone onFile={openFile} className="flex-1" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Recent PDFs sidebar */}
        <AnimatePresence>
          {recentPdfs.length > 0 && (
            <motion.aside
              initial={{ opacity: 0, x: 20, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 220 }}
              exit={{ opacity: 0, x: 20, width: 0 }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              className="flex flex-col shrink-0 border-l border-white/5 overflow-hidden"
              data-ocid="pdf.recent_panel"
            >
              <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
                <Clock size={13} className="text-foreground/40" />
                <span className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
                  Recent
                </span>
              </div>

              <div className="flex-1 overflow-y-auto py-2">
                {recentPdfs.map((pdf, i) => (
                  <motion.div
                    key={pdf.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="group flex items-center gap-2.5 px-3 py-2 mx-2 rounded-lg hover:bg-white/5 transition-smooth cursor-default"
                    data-ocid={`pdf.recent_item.${i + 1}`}
                  >
                    <div className="w-7 h-7 rounded-md flex items-center justify-center bg-red-500/15 border border-red-500/20 shrink-0">
                      <FileText size={13} className="text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-foreground/70 truncate leading-tight">
                        {pdf.name}
                      </p>
                      <p className="text-[10px] text-foreground/30 mt-0.5">
                        {new Date(pdf.openedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeRecent(pdf.id)}
                      className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-white/10 text-foreground/40 hover:text-foreground/70 transition-smooth"
                      aria-label="Remove from recent"
                      data-ocid={`pdf.recent_remove.${i + 1}`}
                    >
                      <X size={11} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

import { GlassPanel } from "@/components/GlassPanel";
import { PowerPointToolbar } from "@/components/powerpoint/PowerPointToolbar";
import { PropertiesPanel } from "@/components/powerpoint/PropertiesPanel";
import { SlideCanvas } from "@/components/powerpoint/SlideCanvas";
import { SlidePanel } from "@/components/powerpoint/SlidePanel";
import { listFiles, saveFile } from "@/lib/fileStorage";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { THEMES, usePresentationStore } from "@/store/usePresentationStore";
import type { Presentation } from "@/store/usePresentationStore";
import {
  ChevronLeft,
  ChevronRight,
  Presentation as PresentationIcon,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

const CANVAS_W = 840;
const CANVAS_H = 472;

function PresentationMode() {
  const {
    presentation,
    activeSlideIndex,
    setActiveSlide,
    setPresentationMode,
  } = usePresentationStore();
  const slides = presentation.slides;
  const current = slides[activeSlideIndex];
  const theme = current ? THEMES[current.theme] : null;
  const presentScale = Math.min(
    1,
    (window.innerWidth * 0.9) / CANVAS_W,
    (window.innerHeight * 0.85) / CANVAS_H,
  );

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") {
        setActiveSlide(Math.min(slides.length - 1, activeSlideIndex + 1));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        setActiveSlide(Math.max(0, activeSlideIndex - 1));
      } else if (e.key === "Escape") {
        setPresentationMode(false);
      }
    },
    [slides.length, activeSlideIndex, setActiveSlide, setPresentationMode],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [handleKey]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ background: theme?.bg ?? "#000" }}
      data-ocid="ppt.presentation_mode"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlideIndex}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          style={{
            width: CANVAS_W * presentScale,
            height: CANVAS_H * presentScale,
            overflow: "hidden",
          }}
        >
          <SlideCanvas
            slideIndex={activeSlideIndex}
            isPreview
            canvasScale={presentScale}
          />
        </motion.div>
      </AnimatePresence>

      {/* Controls overlay */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
        <button
          type="button"
          onClick={() => setActiveSlide(Math.max(0, activeSlideIndex - 1))}
          disabled={activeSlideIndex === 0}
          className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-smooth backdrop-blur-sm"
          aria-label="Previous slide"
          data-ocid="ppt.present_prev_button"
        >
          <ChevronLeft size={20} />
        </button>
        <span className="text-white/60 text-sm font-mono px-3">
          {activeSlideIndex + 1} / {slides.length}
        </span>
        <button
          type="button"
          onClick={() =>
            setActiveSlide(Math.min(slides.length - 1, activeSlideIndex + 1))
          }
          disabled={activeSlideIndex === slides.length - 1}
          className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-smooth backdrop-blur-sm"
          aria-label="Next slide"
          data-ocid="ppt.present_next_button"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setPresentationMode(false)}
        className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-smooth"
        aria-label="Exit presentation mode"
        data-ocid="ppt.present_close_button"
      >
        <X size={18} />
      </button>
    </div>
  );
}

export function PowerPointPage() {
  const {
    currentFile,
    setCurrentFile,
    markClean,
    isDirty,
    updateCurrentContent,
  } = useAppStore();
  const {
    presentation,
    setPresentation,
    setTitle,
    activeSlideIndex,
    isPresentationMode,
  } = usePresentationStore();

  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [canvasScale, setCanvasScale] = useState(1);
  const [titleEditing, setTitleEditing] = useState(false);

  // Compute canvas scale to fit container
  useEffect(() => {
    function measure() {
      if (!canvasContainerRef.current) return;
      const { width, height } =
        canvasContainerRef.current.getBoundingClientRect();
      const scaleX = (width - 32) / CANVAS_W;
      const scaleY = (height - 32) / CANVAS_H;
      setCanvasScale(Math.min(1, scaleX, scaleY));
    }
    measure();
    const ro = new ResizeObserver(measure);
    if (canvasContainerRef.current) ro.observe(canvasContainerRef.current);
    return () => ro.disconnect();
  }, []);

  // Load presentation from currentFile on mount / file change
  // biome-ignore lint/correctness/useExhaustiveDependencies: id-only dep is intentional
  useEffect(() => {
    if (!currentFile) {
      const existing = listFiles("powerpoint");
      if (existing.length > 0) {
        const file = existing[0];
        try {
          const p = JSON.parse(file.content) as Presentation;
          setPresentation(p);
          setCurrentFile(file);
        } catch {
          setCurrentFile(file);
        }
      } else {
        const file = saveFile(
          "Untitled Presentation",
          "powerpoint",
          JSON.stringify(presentation),
        );
        setCurrentFile(file);
      }
    } else if (currentFile.type === "powerpoint") {
      try {
        const p = JSON.parse(currentFile.content) as Presentation;
        setPresentation(p);
      } catch {
        /* use store default */
      }
    }
  }, [currentFile?.id]);

  // Sync store changes back to app store
  // biome-ignore lint/correctness/useExhaustiveDependencies: presentation sync intentional
  useEffect(() => {
    updateCurrentContent(JSON.stringify(presentation));
  }, [presentation]);

  const handleSave = useCallback(() => {
    if (currentFile) {
      saveFile(
        currentFile.name,
        "powerpoint",
        JSON.stringify(presentation),
        currentFile.id,
      );
      markClean();
    }
  }, [currentFile, presentation, markClean]);

  const handleNew = useCallback(() => {
    const file = saveFile("Untitled Presentation", "powerpoint", "{}");
    setCurrentFile(file);
    setTitle("Untitled Presentation");
  }, [setCurrentFile, setTitle]);

  const handleExport = useCallback(() => {
    if (!currentFile) return;
    const blob = new Blob([JSON.stringify(presentation, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${presentation.title}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [currentFile, presentation]);

  const handleImport = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) return;
      const text = await f.text();
      try {
        const p = JSON.parse(text) as Presentation;
        if (!p.slides) throw new Error("Invalid");
        const fileName = f.name.replace(/\.json$/, "");
        const file = saveFile(fileName, "powerpoint", text);
        setCurrentFile(file);
        setPresentation(p);
      } catch {
        alert("Invalid presentation file.");
      }
    };
    input.click();
  }, [setCurrentFile, setPresentation]);

  return (
    <>
      {isPresentationMode && <PresentationMode />}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex-1 flex flex-col min-h-0"
        data-ocid="ppt.page"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 shrink-0">
          <div className="flex items-center gap-2">
            <PresentationIcon size={16} className="text-orange-400 shrink-0" />
            {titleEditing ? (
              <input
                type="text"
                defaultValue={presentation.title}
                onBlur={(e) => {
                  setTitle(e.target.value || "Untitled Presentation");
                  setTitleEditing(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") setTitleEditing(false);
                }}
                className="text-sm font-medium bg-white/5 border border-white/20 rounded px-2 py-0.5 text-foreground focus:outline-none w-48"
                data-ocid="ppt.title_input"
              />
            ) : (
              <button
                type="button"
                onClick={() => setTitleEditing(true)}
                className="text-sm font-medium text-foreground/80 hover:text-foreground transition-smooth"
                data-ocid="ppt.title_button"
              >
                {presentation.title}
              </button>
            )}
            {isDirty && (
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 shrink-0" />
            )}
          </div>
          <span className="text-xs text-foreground/30">
            {presentation.slides.length} slides
          </span>
        </div>

        {/* Toolbar */}
        <div className="px-4 py-2 border-b border-white/5 shrink-0 overflow-x-auto">
          <PowerPointToolbar
            onSave={handleSave}
            onNew={handleNew}
            onExport={handleExport}
            onImport={handleImport}
            isDirty={isDirty}
          />
        </div>

        {/* Editor layout: slides panel | canvas | properties */}
        <div className="flex-1 flex gap-0 min-h-0 overflow-hidden">
          {/* Left: slide panel */}
          <GlassPanel
            variant="dark"
            className={cn(
              "w-44 shrink-0 flex flex-col min-h-0 border-r border-white/5 rounded-none",
            )}
            data-ocid="ppt.left_panel"
          >
            <SlidePanel />
          </GlassPanel>

          {/* Center: canvas */}
          <div
            ref={canvasContainerRef}
            className="flex-1 flex items-start justify-center pt-6 pb-4 px-4 bg-black/20 min-h-0 overflow-auto"
            data-ocid="ppt.canvas_area"
          >
            <div
              style={{
                width: CANVAS_W * canvasScale,
                height: CANVAS_H * canvasScale,
                flexShrink: 0,
              }}
              className="relative"
            >
              <div
                className="shadow-2xl rounded-xl"
                style={{
                  width: CANVAS_W * canvasScale,
                  height: CANVAS_H * canvasScale,
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <SlideCanvas
                  slideIndex={activeSlideIndex}
                  canvasScale={canvasScale}
                />
              </div>
            </div>
          </div>

          {/* Right: properties panel */}
          <GlassPanel
            variant="dark"
            className="w-52 shrink-0 flex flex-col min-h-0 border-l border-white/5 rounded-none"
            data-ocid="ppt.right_panel"
          >
            <PropertiesPanel />
          </GlassPanel>
        </div>
      </motion.div>
    </>
  );
}

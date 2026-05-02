import { cn } from "@/lib/utils";
import { THEMES, usePresentationStore } from "@/store/usePresentationStore";
import { Copy, GripVertical, Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

const THUMB_W = 156;
const THUMB_H = 88;
const CANVAS_W = 840;
const _CANVAS_H = 472;
const SCALE = THUMB_W / CANVAS_W;

function SlideThumbnailPreview({ index }: { index: number }) {
  const { presentation } = usePresentationStore();
  const slide = presentation.slides[index];
  if (!slide) return null;
  const theme = THEMES[slide.theme];

  return (
    <div
      className="relative overflow-hidden pointer-events-none"
      style={{ width: THUMB_W, height: THUMB_H, background: theme.bg }}
    >
      {/* mini elements */}
      {slide.elements.map((el) => {
        const s: React.CSSProperties = {
          position: "absolute",
          left: el.x * SCALE,
          top: el.y * SCALE,
          width: el.width * SCALE,
          height: el.height * SCALE,
          opacity: el.opacity ?? 1,
        };
        if (el.type === "text") {
          return (
            <div
              key={el.id}
              style={{
                ...s,
                fontSize: (el.fontSize ?? 18) * SCALE,
                color: el.fontColor ?? "#fff",
                lineHeight: 1.2,
                overflow: "hidden",
                whiteSpace: "nowrap",
                fontFamily: "var(--font-display, sans-serif)",
              }}
            >
              {el.content}
            </div>
          );
        }
        if (el.type === "rect") {
          return (
            <div
              key={el.id}
              style={{
                ...s,
                background: el.fillColor ?? "rgba(255,255,255,0.1)",
                border: `${(el.borderWidth ?? 1) * SCALE}px solid ${el.borderColor ?? "rgba(255,255,255,0.3)"}`,
                borderRadius: 3,
              }}
            />
          );
        }
        if (el.type === "circle") {
          return (
            <div
              key={el.id}
              style={{
                ...s,
                background: el.fillColor ?? "rgba(255,255,255,0.1)",
                border: `${(el.borderWidth ?? 1) * SCALE}px solid ${el.borderColor ?? "rgba(255,255,255,0.3)"}`,
                borderRadius: "50%",
              }}
            />
          );
        }
        return null;
      })}
      {/* slide number */}
      <div className="absolute bottom-0.5 right-1 text-[8px] text-white/40 font-mono">
        {index + 1}
      </div>
    </div>
  );
}

export function SlidePanel() {
  const {
    presentation,
    activeSlideIndex,
    setActiveSlide,
    addSlide,
    duplicateSlide,
    deleteSlide,
    reorderSlides,
  } = usePresentationStore();

  const dragIdx = useRef<number | null>(null);
  const [draggingOver, setDraggingOver] = useState<number | null>(null);

  const slides = presentation.slides;

  return (
    <div className="flex flex-col h-full min-h-0" data-ocid="ppt.slide_panel">
      <div className="flex items-center justify-between px-2 py-2 shrink-0">
        <span className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
          Slides
        </span>
        <button
          type="button"
          onClick={addSlide}
          className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-foreground/60 hover:text-foreground transition-smooth"
          data-ocid="ppt.add_slide_button"
        >
          <Plus size={12} /> Add
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 px-1 pb-2 min-h-0">
        {slides.map((_, i) => (
          <button
            type="button"
            key={slides[i].id}
            draggable
            onDragStart={() => {
              dragIdx.current = i;
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDraggingOver(i);
            }}
            onDragLeave={() => setDraggingOver(null)}
            onDrop={() => {
              if (dragIdx.current !== null && dragIdx.current !== i) {
                reorderSlides(dragIdx.current, i);
              }
              dragIdx.current = null;
              setDraggingOver(null);
            }}
            onDragEnd={() => {
              dragIdx.current = null;
              setDraggingOver(null);
            }}
            className={cn(
              "group relative rounded-lg overflow-hidden border-2 cursor-pointer transition-smooth w-full text-left bg-transparent p-0",
              i === activeSlideIndex
                ? "border-orange-400/70 shadow-[0_0_0_1px_rgba(251,146,60,0.2)]"
                : "border-white/10 hover:border-white/20",
              draggingOver === i && "border-blue-400/60 scale-[1.02]",
            )}
            data-ocid={`ppt.slide_thumb.${i + 1}`}
            onClick={() => setActiveSlide(i)}
            aria-label={`Slide ${i + 1}`}
          >
            <SlideThumbnailPreview index={i} />
            {/* Hover actions */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-smooth flex items-end justify-end p-1 gap-1 opacity-0 group-hover:opacity-100">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  duplicateSlide(i);
                }}
                className="p-1 rounded bg-white/10 hover:bg-white/20 text-white transition-smooth"
                aria-label="Duplicate slide"
                data-ocid={`ppt.duplicate_slide.${i + 1}`}
              >
                <Copy size={10} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSlide(i);
                }}
                className="p-1 rounded bg-red-500/20 hover:bg-red-500/40 text-red-300 transition-smooth"
                aria-label="Delete slide"
                data-ocid={`ppt.delete_slide.${i + 1}`}
              >
                <Trash2 size={10} />
              </button>
              <div className="p-1 text-white/40 cursor-grab active:cursor-grabbing">
                <GripVertical size={10} />
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="px-1 pb-1 shrink-0">
        <button
          type="button"
          onClick={addSlide}
          className="w-full py-2 rounded-lg border-2 border-dashed border-white/10 hover:border-orange-400/40 text-foreground/30 hover:text-foreground/60 transition-smooth text-xs flex items-center justify-center gap-1"
          data-ocid="ppt.add_slide_bottom_button"
        >
          <Plus size={12} /> New Slide
        </button>
      </div>
    </div>
  );
}

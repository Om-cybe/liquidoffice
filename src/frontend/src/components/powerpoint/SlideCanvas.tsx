import { THEMES, usePresentationStore } from "@/store/usePresentationStore";
import type { SlideElement } from "@/store/usePresentationStore";
import { useCallback, useRef } from "react";
import { SlideElementComponent } from "./SlideElement";

const CANVAS_W = 840;
const CANVAS_H = 472;

interface SlideCanvasProps {
  slideIndex: number;
  isPreview?: boolean;
  canvasScale?: number;
}

export function SlideCanvas({
  slideIndex,
  isPreview = false,
  canvasScale = 1,
}: SlideCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    presentation,
    activeSlideIndex,
    selectedElementId,
    setSelectedElement,
    updateElement,
    deleteElement,
  } = usePresentationStore();

  const slide = presentation.slides[slideIndex];
  const theme = slide
    ? THEMES[slide.theme]
    : THEMES[Object.keys(THEMES)[0] as keyof typeof THEMES];
  const isActive = slideIndex === activeSlideIndex;

  const handleCanvasClick = useCallback(() => {
    if (!isPreview && isActive) setSelectedElement(null);
  }, [isPreview, isActive, setSelectedElement]);

  const handleElementUpdate = useCallback(
    (id: string, patch: Partial<SlideElement>) => {
      updateElement(slideIndex, id, patch);
    },
    [slideIndex, updateElement],
  );

  const handleElementDelete = useCallback(
    (id: string) => {
      deleteElement(slideIndex, id);
    },
    [slideIndex, deleteElement],
  );

  if (!slide) return null;

  return (
    <div
      ref={containerRef}
      data-ocid={isPreview ? undefined : "ppt.canvas"}
      className="relative overflow-hidden select-none"
      style={{
        width: CANVAS_W,
        height: CANVAS_H,
        background: theme.bg,
        borderRadius: isPreview ? 4 : 12,
        transform: `scale(${canvasScale})`,
        transformOrigin: "top left",
        flexShrink: 0,
      }}
      onClick={handleCanvasClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") handleCanvasClick();
      }}
    >
      {/* Decorative ambient glow */}
      {!isPreview && (
        <div
          className="absolute -right-16 -bottom-16 w-72 h-72 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${theme.accent}33 0%, transparent 70%)`,
          }}
        />
      )}
      {slide.elements.map((el) => (
        <SlideElementComponent
          key={el.id}
          element={el}
          isSelected={!isPreview && selectedElementId === el.id}
          canvasScale={canvasScale}
          onSelect={() => {
            if (!isPreview && isActive) setSelectedElement(el.id);
          }}
          onUpdate={(patch) => handleElementUpdate(el.id, patch)}
          onDelete={() => handleElementDelete(el.id)}
        />
      ))}
    </div>
  );
}

export function SlideThumbnail({ slideIndex }: { slideIndex: number }) {
  return (
    <div
      className="relative overflow-hidden rounded"
      style={{ width: "100%", aspectRatio: "16/9" }}
    >
      <div
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          transformOrigin: "top left",
        }}
      >
        <SlideCanvas slideIndex={slideIndex} isPreview canvasScale={1} />
      </div>
    </div>
  );
}

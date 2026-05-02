import { cn } from "@/lib/utils";
import type { SlideElement as SlideElementType } from "@/store/usePresentationStore";
import { useCallback, useRef, useState } from "react";

const CANVAS_W = 840;
const CANVAS_H = 472;

interface SlideElementProps {
  element: SlideElementType;
  isSelected: boolean;
  canvasScale: number;
  onSelect: () => void;
  onUpdate: (patch: Partial<SlideElementType>) => void;
  onDelete: () => void;
}

export function SlideElementComponent({
  element,
  isSelected,
  canvasScale,
  onSelect,
  onUpdate,
  onDelete,
}: SlideElementProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState(false);
  const dragStart = useRef<{
    mx: number;
    my: number;
    ex: number;
    ey: number;
  } | null>(null);
  const resizeStart = useRef<{
    mx: number;
    my: number;
    ew: number;
    eh: number;
  } | null>(null);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (isEditing) return;
      e.stopPropagation();
      onSelect();
      dragStart.current = {
        mx: e.clientX,
        my: e.clientY,
        ex: element.x,
        ey: element.y,
      };
      setDragging(true);

      const onMove = (ev: MouseEvent) => {
        if (!dragStart.current) return;
        const dx = (ev.clientX - dragStart.current.mx) / canvasScale;
        const dy = (ev.clientY - dragStart.current.my) / canvasScale;
        const nx = Math.max(
          0,
          Math.min(CANVAS_W - element.width, dragStart.current.ex + dx),
        );
        const ny = Math.max(
          0,
          Math.min(CANVAS_H - element.height, dragStart.current.ey + dy),
        );
        onUpdate({ x: nx, y: ny });
      };
      const onUp = () => {
        setDragging(false);
        dragStart.current = null;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [element, isEditing, canvasScale, onSelect, onUpdate],
  );

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      resizeStart.current = {
        mx: e.clientX,
        my: e.clientY,
        ew: element.width,
        eh: element.height,
      };
      setResizing(true);

      const onMove = (ev: MouseEvent) => {
        if (!resizeStart.current) return;
        const dx = (ev.clientX - resizeStart.current.mx) / canvasScale;
        const dy = (ev.clientY - resizeStart.current.my) / canvasScale;
        onUpdate({
          width: Math.max(40, resizeStart.current.ew + dx),
          height: Math.max(24, resizeStart.current.eh + dy),
        });
      };
      const onUp = () => {
        setResizing(false);
        resizeStart.current = null;
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [element, canvasScale, onUpdate],
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Delete" || e.key === "Backspace") {
      if (!isEditing) onDelete();
    }
    if (e.key === "Escape") setIsEditing(false);
  };

  const style: React.CSSProperties = {
    position: "absolute",
    left: element.x,
    top: element.y,
    width: element.width,
    height: element.height,
    opacity: element.opacity ?? 1,
    cursor: dragging ? "grabbing" : isEditing ? "text" : "grab",
    userSelect: isEditing ? "text" : "none",
  };

  const renderContent = () => {
    if (element.type === "text") {
      return (
        <div
          contentEditable={isEditing}
          suppressContentEditableWarning
          onDoubleClick={(e) => {
            e.stopPropagation();
            setIsEditing(true);
          }}
          onBlur={(e) => {
            onUpdate({ content: e.currentTarget.textContent ?? "" });
            setIsEditing(false);
          }}
          className="w-full h-full overflow-hidden break-words leading-tight focus:outline-none"
          style={{
            fontSize: element.fontSize ?? 18,
            color: element.fontColor ?? "#ffffff",
            fontFamily: "var(--font-display, sans-serif)",
            padding: 4,
          }}
        >
          {element.content}
        </div>
      );
    }
    if (element.type === "rect") {
      return (
        <div
          className="w-full h-full rounded-lg"
          style={{
            background: element.fillColor ?? "rgba(255,255,255,0.1)",
            border: `${element.borderWidth ?? 1}px solid ${element.borderColor ?? "rgba(255,255,255,0.3)"}`,
          }}
        />
      );
    }
    if (element.type === "circle") {
      return (
        <div
          className="w-full h-full rounded-full"
          style={{
            background: element.fillColor ?? "rgba(255,255,255,0.1)",
            border: `${element.borderWidth ?? 1}px solid ${element.borderColor ?? "rgba(255,255,255,0.3)"}`,
          }}
        />
      );
    }
    if (element.type === "image" && element.src) {
      return (
        <img
          src={element.src}
          alt="element"
          className="w-full h-full object-cover rounded"
        />
      );
    }
    return null;
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: complex draggable element needs div
    <div
      role="button"
      tabIndex={0}
      style={style}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
      data-ocid={`ppt.element.${element.id}`}
      className={cn(
        "group",
        isSelected && "outline outline-2 outline-offset-1 outline-blue-400/70",
        !isEditing && resizing && "select-none",
      )}
    >
      {renderContent()}
      {isSelected && !isEditing && (
        <>
          {/* Resize handle */}
          <div
            className="absolute bottom-0 right-0 w-3 h-3 bg-blue-400 rounded-sm cursor-se-resize"
            onMouseDown={handleResizeMouseDown}
          />
          {/* Delete handle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="absolute -top-3 -right-3 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center leading-none hover:bg-red-600 transition-smooth"
            aria-label="Delete element"
          >
            ×
          </button>
        </>
      )}
    </div>
  );
}

import { cn } from "@/lib/utils";
import { THEMES, usePresentationStore } from "@/store/usePresentationStore";
import type { ThemeId, TransitionType } from "@/store/usePresentationStore";
import {
  AlignLeft,
  CircleIcon,
  Layers,
  Move,
  Palette,
  Sliders,
  SquareIcon,
  Type,
} from "lucide-react";
import { useState } from "react";

type PanelTab = "element" | "slide";

function ColorInput({
  label,
  value,
  onChange,
}: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-foreground/50 shrink-0">{label}</span>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          value={value.startsWith("#") ? value : "#ffffff"}
          onChange={(e) => onChange(e.target.value)}
          className="w-6 h-6 rounded cursor-pointer border border-white/20 bg-transparent"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-20 text-xs px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-foreground/80 focus:outline-none focus:border-white/30"
        />
      </div>
    </div>
  );
}

function NumberInput({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-foreground/50 shrink-0">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-20 text-xs px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-foreground/80 focus:outline-none focus:border-white/30 text-right"
      />
    </div>
  );
}

function RangeInput({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-foreground/50">{label}</span>
        <span className="text-xs text-foreground/40 font-mono">
          {Math.round(value * 100)}%
        </span>
      </div>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step ?? 0.01}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-blue-400"
      />
    </div>
  );
}

const THEME_IDS: ThemeId[] = ["dark-glass", "ocean", "sunset", "forest"];
const TRANSITIONS: TransitionType[] = ["none", "fade", "slide"];

export function PropertiesPanel() {
  const {
    presentation,
    activeSlideIndex,
    selectedElementId,
    updateElement,
    updateSlideTheme,
    updateSlideTransition,
  } = usePresentationStore();

  const [tab, setTab] = useState<PanelTab>("element");

  const slide = presentation.slides[activeSlideIndex];
  const element = slide?.elements.find((e) => e.id === selectedElementId);

  const updateEl = (patch: Parameters<typeof updateElement>[2]) => {
    if (!element) return;
    updateElement(activeSlideIndex, element.id, patch);
  };

  return (
    <div
      className="flex flex-col h-full min-h-0"
      data-ocid="ppt.properties_panel"
    >
      {/* Tabs */}
      <div className="flex border-b border-white/10 shrink-0">
        {(["element", "slide"] as PanelTab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 py-2 text-xs font-medium capitalize transition-smooth",
              tab === t
                ? "text-foreground border-b-2 border-orange-400"
                : "text-foreground/40 hover:text-foreground/70",
            )}
            data-ocid={`ppt.properties_tab.${t}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4 min-h-0">
        {tab === "element" && (
          // biome-ignore lint/complexity/noUselessFragments: wraps conditional content
          <>
            {!element ? (
              <div
                className="flex flex-col items-center justify-center py-8 text-center"
                data-ocid="ppt.no_selection"
              >
                <Move size={28} className="text-foreground/20 mb-3" />
                <p className="text-xs text-foreground/30">
                  Select an element
                  <br />
                  to edit its properties
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Position & Size */}
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Move size={12} className="text-foreground/40" />
                    <span className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
                      Position & Size
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <NumberInput
                        label="X"
                        value={Math.round(element.x)}
                        min={0}
                        onChange={(v) => updateEl({ x: v })}
                      />
                      <NumberInput
                        label="Y"
                        value={Math.round(element.y)}
                        min={0}
                        onChange={(v) => updateEl({ y: v })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <NumberInput
                        label="W"
                        value={Math.round(element.width)}
                        min={20}
                        onChange={(v) => updateEl({ width: v })}
                      />
                      <NumberInput
                        label="H"
                        value={Math.round(element.height)}
                        min={20}
                        onChange={(v) => updateEl({ height: v })}
                      />
                    </div>
                  </div>
                </div>

                {/* Text properties */}
                {element.type === "text" && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Type size={12} className="text-foreground/40" />
                      <span className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
                        Text
                      </span>
                    </div>
                    <div className="space-y-2">
                      <NumberInput
                        label="Font Size"
                        value={element.fontSize ?? 18}
                        min={8}
                        max={144}
                        onChange={(v) => updateEl({ fontSize: v })}
                      />
                      <ColorInput
                        label="Font Color"
                        value={element.fontColor ?? "#ffffff"}
                        onChange={(v) => updateEl({ fontColor: v })}
                      />
                    </div>
                  </div>
                )}

                {/* Shape properties */}
                {(element.type === "rect" || element.type === "circle") && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      {element.type === "rect" ? (
                        <SquareIcon size={12} className="text-foreground/40" />
                      ) : (
                        <CircleIcon size={12} className="text-foreground/40" />
                      )}
                      <span className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
                        Shape
                      </span>
                    </div>
                    <div className="space-y-2">
                      <ColorInput
                        label="Fill"
                        value={element.fillColor ?? "rgba(255,255,255,0.1)"}
                        onChange={(v) => updateEl({ fillColor: v })}
                      />
                      <ColorInput
                        label="Border"
                        value={element.borderColor ?? "rgba(255,255,255,0.3)"}
                        onChange={(v) => updateEl({ borderColor: v })}
                      />
                      <NumberInput
                        label="Border W"
                        value={element.borderWidth ?? 1}
                        min={0}
                        max={20}
                        onChange={(v) => updateEl({ borderWidth: v })}
                      />
                    </div>
                  </div>
                )}

                {/* Opacity */}
                <div>
                  <div className="flex items-center gap-1.5 mb-2">
                    <Sliders size={12} className="text-foreground/40" />
                    <span className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
                      Opacity
                    </span>
                  </div>
                  <RangeInput
                    label=""
                    value={element.opacity ?? 1}
                    min={0}
                    max={1}
                    onChange={(v) => updateEl({ opacity: v })}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {tab === "slide" && slide && (
          <div className="space-y-4">
            {/* Theme */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Palette size={12} className="text-foreground/40" />
                <span className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
                  Theme
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {THEME_IDS.map((id) => {
                  const t = THEMES[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => updateSlideTheme(activeSlideIndex, id)}
                      className={cn(
                        "relative h-14 rounded-lg overflow-hidden border-2 transition-smooth text-left",
                        slide.theme === id
                          ? "border-orange-400/70"
                          : "border-white/10 hover:border-white/25",
                      )}
                      style={{ background: t.bg }}
                      data-ocid={`ppt.theme.${id}`}
                    >
                      <div className="absolute inset-0 flex items-end p-1.5">
                        <span className="text-[9px] font-medium text-white/80">
                          {t.label}
                        </span>
                      </div>
                      {slide.theme === id && (
                        <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-orange-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transition */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Layers size={12} className="text-foreground/40" />
                <span className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
                  Transition
                </span>
              </div>
              <div className="flex gap-2">
                {TRANSITIONS.map((tr) => (
                  <button
                    key={tr}
                    type="button"
                    onClick={() => updateSlideTransition(activeSlideIndex, tr)}
                    className={cn(
                      "flex-1 py-1.5 rounded-lg text-xs capitalize transition-smooth border",
                      slide.transition === tr
                        ? "bg-orange-400/20 border-orange-400/50 text-orange-300"
                        : "border-white/10 bg-white/5 text-foreground/50 hover:text-foreground/80",
                    )}
                    data-ocid={`ppt.transition.${tr}`}
                  >
                    {tr}
                  </button>
                ))}
              </div>
            </div>

            {/* Slide info */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <AlignLeft size={12} className="text-foreground/40" />
                <span className="text-xs font-medium text-foreground/50 uppercase tracking-wider">
                  Info
                </span>
              </div>
              <div className="text-xs text-foreground/40 space-y-1">
                <p>
                  Slide {activeSlideIndex + 1} of {presentation.slides.length}
                </p>
                <p>
                  {slide.elements.length} element
                  {slide.elements.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

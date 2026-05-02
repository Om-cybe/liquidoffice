import { create } from "zustand";

export type ElementType = "text" | "rect" | "circle" | "image";
export type TransitionType = "none" | "fade" | "slide";

export interface SlideElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  content?: string;
  src?: string;
  fontSize?: number;
  fontColor?: string;
  fillColor?: string;
  borderColor?: string;
  borderWidth?: number;
  opacity?: number;
}

export type ThemeId = "dark-glass" | "ocean" | "sunset" | "forest";

export const THEMES: Record<
  ThemeId,
  { label: string; bg: string; accent: string; textColor: string }
> = {
  "dark-glass": {
    label: "Dark Glass",
    bg: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
    accent: "#818cf8",
    textColor: "#e0e7ff",
  },
  ocean: {
    label: "Ocean",
    bg: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
    accent: "#38bdf8",
    textColor: "#e0f2fe",
  },
  sunset: {
    label: "Sunset",
    bg: "linear-gradient(135deg, #fc4a1a, #f7b733, #e55d87)",
    accent: "#fbbf24",
    textColor: "#fff7ed",
  },
  forest: {
    label: "Forest",
    bg: "linear-gradient(135deg, #134e5e, #71b280, #1a3c34)",
    accent: "#4ade80",
    textColor: "#f0fdf4",
  },
};

export interface Slide {
  id: string;
  theme: ThemeId;
  transition: TransitionType;
  elements: SlideElement[];
  customBg?: string;
}

export interface Presentation {
  title: string;
  slides: Slide[];
}

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function makeDefaultSlide(themeId: ThemeId = "dark-glass"): Slide {
  const theme = THEMES[themeId];
  return {
    id: makeId(),
    theme: themeId,
    transition: "none",
    elements: [
      {
        id: makeId(),
        type: "text",
        x: 80,
        y: 140,
        width: 680,
        height: 80,
        content: "Click to add title",
        fontSize: 42,
        fontColor: theme.textColor,
        opacity: 1,
      },
      {
        id: makeId(),
        type: "text",
        x: 80,
        y: 250,
        width: 680,
        height: 60,
        content: "Add your content here",
        fontSize: 22,
        fontColor: theme.accent,
        opacity: 0.85,
      },
    ],
  };
}

const INITIAL_PRESENTATION: Presentation = {
  title: "Untitled Presentation",
  slides: [
    {
      ...makeDefaultSlide("dark-glass"),
      elements: [
        {
          id: makeId(),
          type: "text",
          x: 80,
          y: 120,
          width: 680,
          height: 90,
          content: "Welcome to LiquidOffice",
          fontSize: 48,
          fontColor: "#e0e7ff",
          opacity: 1,
        },
        {
          id: makeId(),
          type: "text",
          x: 80,
          y: 240,
          width: 580,
          height: 60,
          content: "Create stunning presentations with liquid glass design",
          fontSize: 22,
          fontColor: "#818cf8",
          opacity: 0.9,
        },
        {
          id: makeId(),
          type: "circle",
          x: 640,
          y: 80,
          width: 180,
          height: 180,
          fillColor: "rgba(129,140,248,0.15)",
          borderColor: "rgba(129,140,248,0.4)",
          borderWidth: 2,
          opacity: 0.8,
        },
      ],
    },
    {
      ...makeDefaultSlide("ocean"),
      elements: [
        {
          id: makeId(),
          type: "text",
          x: 80,
          y: 120,
          width: 680,
          height: 90,
          content: "Your Vision",
          fontSize: 48,
          fontColor: "#e0f2fe",
          opacity: 1,
        },
        {
          id: makeId(),
          type: "text",
          x: 80,
          y: 240,
          width: 560,
          height: 60,
          content: "Add your key points and objectives here",
          fontSize: 22,
          fontColor: "#38bdf8",
          opacity: 0.9,
        },
        {
          id: makeId(),
          type: "rect",
          x: 640,
          y: 100,
          width: 160,
          height: 160,
          fillColor: "rgba(56,189,248,0.15)",
          borderColor: "rgba(56,189,248,0.4)",
          borderWidth: 2,
          opacity: 0.8,
        },
      ],
    },
    {
      ...makeDefaultSlide("sunset"),
      elements: [
        {
          id: makeId(),
          type: "text",
          x: 80,
          y: 120,
          width: 680,
          height: 90,
          content: "Next Steps",
          fontSize: 48,
          fontColor: "#fff7ed",
          opacity: 1,
        },
        {
          id: makeId(),
          type: "text",
          x: 80,
          y: 240,
          width: 560,
          height: 60,
          content: "Outline your roadmap and call to action",
          fontSize: 22,
          fontColor: "#fbbf24",
          opacity: 0.9,
        },
      ],
    },
  ],
};

interface HistoryEntry {
  slides: Slide[];
}

interface PresentationState {
  presentation: Presentation;
  activeSlideIndex: number;
  selectedElementId: string | null;
  isPresentationMode: boolean;
  history: HistoryEntry[];
  historyIndex: number;

  setPresentation: (p: Presentation) => void;
  setTitle: (title: string) => void;
  setActiveSlide: (idx: number) => void;
  setSelectedElement: (id: string | null) => void;
  addSlide: () => void;
  duplicateSlide: (idx: number) => void;
  deleteSlide: (idx: number) => void;
  reorderSlides: (from: number, to: number) => void;
  updateSlideTheme: (idx: number, theme: ThemeId) => void;
  updateSlideTransition: (idx: number, transition: TransitionType) => void;
  addElement: (slideIdx: number, el: Omit<SlideElement, "id">) => void;
  updateElement: (
    slideIdx: number,
    id: string,
    patch: Partial<SlideElement>,
  ) => void;
  deleteElement: (slideIdx: number, id: string) => void;
  setPresentationMode: (v: boolean) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  _push: (slides: Slide[]) => void;
}

function snapshot(slides: Slide[]): HistoryEntry {
  return { slides: JSON.parse(JSON.stringify(slides)) as Slide[] };
}

export const usePresentationStore = create<PresentationState>((set, get) => ({
  presentation: INITIAL_PRESENTATION,
  activeSlideIndex: 0,
  selectedElementId: null,
  isPresentationMode: false,
  history: [snapshot(INITIAL_PRESENTATION.slides)],
  historyIndex: 0,
  canUndo: false,
  canRedo: false,

  setPresentation: (p) => {
    set({
      presentation: p,
      activeSlideIndex: 0,
      selectedElementId: null,
      history: [snapshot(p.slides)],
      historyIndex: 0,
      canUndo: false,
      canRedo: false,
    });
  },

  setTitle: (title) =>
    set((s) => ({ presentation: { ...s.presentation, title } })),

  setActiveSlide: (idx) =>
    set({ activeSlideIndex: idx, selectedElementId: null }),

  setSelectedElement: (id) => set({ selectedElementId: id }),

  setPresentationMode: (v) => set({ isPresentationMode: v }),

  _push: (newSlides: Slide[]) => {
    const { history, historyIndex } = get();
    const trimmed = history.slice(0, historyIndex + 1);
    const next = [...trimmed, snapshot(newSlides)].slice(-50);
    set((s) => ({
      presentation: { ...s.presentation, slides: newSlides },
      history: next,
      historyIndex: next.length - 1,
      canUndo: next.length > 1,
      canRedo: false,
    }));
  },

  addSlide: () => {
    const { presentation, activeSlideIndex } = get();
    const currentTheme =
      presentation.slides[activeSlideIndex]?.theme ?? "dark-glass";
    const newSlide = makeDefaultSlide(currentTheme);
    const newSlides = [...presentation.slides, newSlide];
    get()._push(newSlides);
    set({ activeSlideIndex: newSlides.length - 1 });
  },

  duplicateSlide: (idx) => {
    const { presentation } = get();
    const original = presentation.slides[idx];
    const dupe: Slide = {
      ...(JSON.parse(JSON.stringify(original)) as Slide),
      id: makeId(),
    };
    dupe.elements = dupe.elements.map((e) => ({ ...e, id: makeId() }));
    const newSlides = [
      ...presentation.slides.slice(0, idx + 1),
      dupe,
      ...presentation.slides.slice(idx + 1),
    ];
    get()._push(newSlides);
    set({ activeSlideIndex: idx + 1 });
  },

  deleteSlide: (idx) => {
    const { presentation, activeSlideIndex } = get();
    if (presentation.slides.length <= 1) return;
    const newSlides = presentation.slides.filter((_, i) => i !== idx);
    get()._push(newSlides);
    set({ activeSlideIndex: Math.min(activeSlideIndex, newSlides.length - 1) });
  },

  reorderSlides: (from, to) => {
    const { presentation } = get();
    const arr = [...presentation.slides];
    const [moved] = arr.splice(from, 1);
    arr.splice(to, 0, moved);
    get()._push(arr);
    set({ activeSlideIndex: to });
  },

  updateSlideTheme: (idx, theme) => {
    const { presentation } = get();
    const newSlides = presentation.slides.map((s, i) =>
      i === idx ? { ...s, theme } : s,
    );
    get()._push(newSlides);
  },

  updateSlideTransition: (idx, transition) => {
    const { presentation } = get();
    const newSlides = presentation.slides.map((s, i) =>
      i === idx ? { ...s, transition } : s,
    );
    get()._push(newSlides);
  },

  addElement: (slideIdx, el) => {
    const { presentation } = get();
    const newEl: SlideElement = { ...el, id: makeId() };
    const newSlides = presentation.slides.map((s, i) =>
      i === slideIdx ? { ...s, elements: [...s.elements, newEl] } : s,
    );
    get()._push(newSlides);
    set({ selectedElementId: newEl.id });
  },

  updateElement: (slideIdx, id, patch) => {
    const { presentation } = get();
    const newSlides = presentation.slides.map((s, i) =>
      i === slideIdx
        ? {
            ...s,
            elements: s.elements.map((e) =>
              e.id === id ? { ...e, ...patch } : e,
            ),
          }
        : s,
    );
    get()._push(newSlides);
  },

  deleteElement: (slideIdx, id) => {
    const { presentation } = get();
    const newSlides = presentation.slides.map((s, i) =>
      i === slideIdx
        ? { ...s, elements: s.elements.filter((e) => e.id !== id) }
        : s,
    );
    get()._push(newSlides);
    set({ selectedElementId: null });
  },

  undo: () => {
    const { history, historyIndex, presentation } = get();
    if (historyIndex <= 0) return;
    const newIdx = historyIndex - 1;
    set({
      presentation: {
        ...presentation,
        slides: JSON.parse(JSON.stringify(history[newIdx].slides)) as Slide[],
      },
      historyIndex: newIdx,
      canUndo: newIdx > 0,
      canRedo: true,
      selectedElementId: null,
    });
  },

  redo: () => {
    const { history, historyIndex, presentation } = get();
    if (historyIndex >= history.length - 1) return;
    const newIdx = historyIndex + 1;
    set({
      presentation: {
        ...presentation,
        slides: JSON.parse(JSON.stringify(history[newIdx].slides)) as Slide[],
      },
      historyIndex: newIdx,
      canUndo: true,
      canRedo: newIdx < history.length - 1,
      selectedElementId: null,
    });
  },
}));

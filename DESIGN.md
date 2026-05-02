# Design Brief

## Direction
Liquid Glassmorphism Office Suite — premium dark productivity tools with frosted glass panels, layered transparency, and tool-specific accent colors.

## Tone
Refined tech-forward aesthetic combining glassmorphism elegance with deep indigo nighttime mood and smooth interactive transitions.

## Differentiation
Four-tool suite (Word, Excel, PowerPoint, PDF) unified by liquid glassmorphism glass panels with distinct accent colors per tool, creating immediate visual recognition and offline-first capability.

## Color Palette

| Token          | OKLCH            | Role                              |
| -------------- | ---------------- | --------------------------------- |
| background     | 0.13 0.02 280    | Deep indigo night base            |
| foreground     | 0.92 0.01 280    | Light text on dark background     |
| card           | 0.18 0.025 280   | Frosted glass card background     |
| primary        | 0.65 0.25 240    | Blue accent (Word, UI buttons)    |
| success        | 0.65 0.18 150    | Green accent (Excel)              |
| warning        | 0.72 0.22 55     | Orange accent (PowerPoint)        |
| destructive    | 0.6 0.20 25      | Red accent (PDF)                  |
| border         | 0.3 0.025 280    | Subtle glass borders              |

## Typography
- Display: Space Grotesk — bold, modern headings and tool titles
- Body: DM Sans — clean product UI labels and content
- Mono: Geist Mono — code snippets, cell references, spreadsheet data
- Scale: hero `text-5xl font-bold tracking-tight`, h2 `text-3xl font-bold`, label `text-sm font-semibold`, body `text-base`

## Elevation & Depth
Multi-layer glassmorphism with backdrop-blur (12px) creating depth. Shadows increase with elevation: subtle `glass-sm` (0 8px 32px) for cards, elevated `glass-lg` (0 20px 40px) for modals. Surface hierarchy through transparency gradients and micro-shadows.

## Structural Zones

| Zone    | Treatment                               | Border          | Notes                                    |
| ------- | --------------------------------------- | --------------- | ---------------------------------------- |
| Header  | Glass dark (bg-card/70), backdrop-blur  | white/10        | Dashboard title and app launcher header  |
| Content | Glass morphism panels, layered          | white/20        | Each tool editor, alternating bg-card    |
| Sidebar | Glass dark darker (bg-card/50)          | white/10        | Tool navigation, floating above content  |
| Modals  | Glass morphism elevated (bg-card/80)    | white/20        | Save/import dialogs                      |

## Spacing & Rhythm
Spacer scale: 4px, 8px, 12px, 16px, 24px, 32px. Content sections use 24px gaps, internal micro-spacing 8-12px. Cards have 16px internal padding. Hero section 48px vertical rhythm creates breathing room between app launchers.

## Component Patterns
- Buttons: Glass morphism (bg-card/70, border white/20), rounded-lg (8px), hover lift + deepened glass (bg-card/80, border white/20)
- Cards: Rounded-lg (8px), glass-dark with glass-hover, shadow-glass-sm, 16px padding
- Badges: Rounded-full (24px), tool-specific accent color (word/excel/powerpoint/pdf), text-xs font-semibold
- Inputs: Glass morphism (bg-card/60), border white/10, focus ring primary-blue

## Motion
- Entrance: Fade-in (0.4s ease-out) + slide-up (0.5s ease-out) for cards, staggered on dashboard load
- Hover: Lift + glass-float (3s infinite, subtle 2px translateY), deepened backdrop-blur
- Decorative: Glass-float on idle cards, smooth color transitions on tool accent switches (0.3s cubic-bezier)

## Constraints
- No shadows except glass-specific (shadow-glass-sm/lg)
- Backdrop-blur minimum 12px on all glass surfaces
- Border opacity: white/20 (default), white/10 (subtle), white/30 (accent)
- All transparency via rgba() and CSS variables, never arbitrary hex
- Tool accents applied only to icon, title, and active state indicators (not background fills)
- Offline-first: no image fetches, local asset-only

## Signature Detail
Liquid frosted glass panels with 12px backdrop-blur and layered transparency gradients (bg-card/70 → white/20 border) create the defining glassmorphism aesthetic. Subtle glass-float animation (±2px vertical bounce) on idle elements adds premium perceived depth without distraction.

import { cn } from "@/lib/utils";
import type { CSSProperties, ReactNode } from "react";

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  variant?: "default" | "dark" | "elevated";
  style?: CSSProperties;
  "data-ocid"?: string;
}

export function GlassPanel({
  children,
  className,
  variant = "default",
  style,
  "data-ocid": dataOcid,
}: GlassPanelProps) {
  return (
    <div
      data-ocid={dataOcid}
      style={style}
      className={cn(
        "rounded-xl transition-smooth",
        variant === "default" && "glass-morphism",
        variant === "dark" && "glass-dark",
        variant === "elevated" &&
          "glass-morphism shadow-glass-lg border-white/30",
        className,
      )}
    >
      {children}
    </div>
  );
}

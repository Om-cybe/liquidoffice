import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface ToolbarGroupProps {
  children: ReactNode;
  className?: string;
}

export function ToolbarGroup({ children, className }: ToolbarGroupProps) {
  return (
    <div className={cn("flex items-center gap-1", className)}>{children}</div>
  );
}

export function ToolbarSeparator() {
  return <div className="w-px h-6 bg-white/15 mx-1 shrink-0" />;
}

interface ToolbarButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  label?: string;
  "data-ocid"?: string;
}

export function ToolbarButton({
  children,
  active,
  label,
  className,
  "data-ocid": dataOcid,
  ...props
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      data-ocid={dataOcid}
      className={cn(
        "flex items-center justify-center h-8 w-8 rounded-lg text-sm",
        "text-foreground/70 hover:text-foreground",
        "hover:bg-white/10 transition-smooth",
        active && "bg-white/15 text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface ToolbarProps {
  children: ReactNode;
  className?: string;
}

export function Toolbar({ children, className }: ToolbarProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 px-3 py-2 glass-dark rounded-xl border border-white/10",
        className,
      )}
    >
      {children}
    </div>
  );
}

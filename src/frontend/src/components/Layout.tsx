import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import type { ToolType } from "@/store/useAppStore";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Droplets,
  FileSearch,
  FileText,
  FolderOpen,
  Home,
  Presentation,
  Table2,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { FileManager } from "./FileManager";

const NAV_ITEMS: Array<{
  id: ToolType | "home";
  label: string;
  icon: ReactNode;
  to: string;
  accent: string;
}> = [
  {
    id: "home",
    label: "Home",
    icon: <Home size={16} />,
    to: "/",
    accent: "text-foreground/70",
  },
  {
    id: "word",
    label: "Word",
    icon: <FileText size={16} />,
    to: "/word",
    accent: "text-blue-400",
  },
  {
    id: "excel",
    label: "Excel",
    icon: <Table2 size={16} />,
    to: "/excel",
    accent: "text-green-400",
  },
  {
    id: "powerpoint",
    label: "PowerPoint",
    icon: <Presentation size={16} />,
    to: "/powerpoint",
    accent: "text-orange-400",
  },
  {
    id: "pdf",
    label: "PDF",
    icon: <FileSearch size={16} />,
    to: "/pdf",
    accent: "text-red-400",
  },
];

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { currentTool, currentFile, isDirty } = useAppStore();
  const [fileManagerOpen, setFileManagerOpen] = useState(false);
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  const activeTool: ToolType = currentTool ?? "word";

  return (
    <div
      className="flex flex-col min-h-screen"
      style={{ background: "oklch(0.1 0.025 280)" }}
    >
      {/* Animated background blobs */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: "oklch(0.5 0.25 240)" }}
        />
        <div
          className="absolute top-1/3 -right-32 w-80 h-80 rounded-full opacity-15 blur-3xl"
          style={{ background: "oklch(0.55 0.2 280)" }}
        />
        <div
          className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full opacity-10 blur-3xl"
          style={{ background: "oklch(0.5 0.25 200)" }}
        />
      </div>

      {/* Top Nav */}
      <header
        className="relative z-20 sticky top-0"
        style={{
          backdropFilter: "blur(20px)",
          background: "rgba(18, 12, 46, 0.7)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div className="flex items-center gap-4 px-4 py-3">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 mr-2"
            data-ocid="nav.logo_link"
          >
            <span
              className="flex items-center justify-center w-8 h-8 rounded-lg"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.65 0.25 240), oklch(0.65 0.2 280))",
              }}
            >
              <Droplets size={16} className="text-white" />
            </span>
            <span className="font-display font-bold text-base text-foreground hidden sm:block">
              Liquid<span className="text-primary">Office</span>
            </span>
          </Link>

          {/* Nav tabs */}
          <nav
            className="flex items-center gap-1 flex-1"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.to ||
                (item.to !== "/" && pathname.startsWith(item.to));
              return (
                <Link
                  key={item.id}
                  to={item.to as "/"}
                  data-ocid={`nav.${item.id}_link`}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth",
                    isActive
                      ? cn("bg-white/12 border border-white/15", item.accent)
                      : "text-foreground/50 hover:text-foreground/80 hover:bg-white/8",
                  )}
                >
                  <span className={cn(isActive ? item.accent : "")}>
                    {item.icon}
                  </span>
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* File actions */}
          <div className="flex items-center gap-2 shrink-0">
            {currentFile && (
              <span className="text-xs text-foreground/40 hidden lg:block truncate max-w-32">
                {isDirty && <span className="text-orange-400 mr-1">●</span>}
                {currentFile.name}
              </span>
            )}
            {currentTool && (
              <button
                type="button"
                onClick={() => setFileManagerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 glass-morphism rounded-lg text-sm text-foreground/70 hover:text-foreground transition-smooth"
                data-ocid="nav.open_file_button"
              >
                <FolderOpen size={15} />
                <span className="hidden sm:inline">Files</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex-1 flex flex-col">{children}</main>

      {/* Footer */}
      <footer
        className="relative z-10 py-3 px-6 text-center text-xs text-foreground/25"
        style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
      >
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
          className="hover:text-foreground/50 transition-smooth underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          caffeine.ai
        </a>
      </footer>

      {fileManagerOpen && currentTool && (
        <FileManager
          open={fileManagerOpen}
          tool={activeTool}
          onClose={() => setFileManagerOpen(false)}
        />
      )}
    </div>
  );
}

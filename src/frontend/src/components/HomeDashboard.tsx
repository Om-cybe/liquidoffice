import { listFiles } from "@/lib/fileStorage";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import type { ToolType } from "@/store/useAppStore";
import type { AppFile } from "@/store/useAppStore";
import { useNavigate } from "@tanstack/react-router";
import {
  ChevronRight,
  Clock,
  FileSearch,
  FileText,
  Presentation,
  Sparkles,
  Table2,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { FileManager } from "./FileManager";
import { GlassPanel } from "./GlassPanel";

const TOOLS: Array<{
  id: ToolType;
  label: string;
  description: string;
  icon: React.ReactNode;
  accent: string;
  accentBg: string;
  route: string;
}> = [
  {
    id: "word",
    label: "Word",
    description: "Rich text documents with full formatting",
    icon: <FileText size={28} />,
    accent: "text-blue-400",
    accentBg: "bg-blue-500/15 hover:bg-blue-500/25",
    route: "/word",
  },
  {
    id: "excel",
    label: "Excel",
    description: "Spreadsheets, tables, and formulas",
    icon: <Table2 size={28} />,
    accent: "text-green-400",
    accentBg: "bg-green-500/15 hover:bg-green-500/25",
    route: "/excel",
  },
  {
    id: "powerpoint",
    label: "PowerPoint",
    description: "Slide presentations and decks",
    icon: <Presentation size={28} />,
    accent: "text-orange-400",
    accentBg: "bg-orange-500/15 hover:bg-orange-500/25",
    route: "/powerpoint",
  },
  {
    id: "pdf",
    label: "PDF Viewer",
    description: "View, annotate, and export PDFs",
    icon: <FileSearch size={28} />,
    accent: "text-red-400",
    accentBg: "bg-red-500/15 hover:bg-red-500/25",
    route: "/pdf",
  },
];

const TOOL_ICON: Record<ToolType, React.ReactNode> = {
  word: <FileText size={16} className="text-blue-400" />,
  excel: <Table2 size={16} className="text-green-400" />,
  powerpoint: <Presentation size={16} className="text-orange-400" />,
  pdf: <FileSearch size={16} className="text-red-400" />,
};

export function HomeDashboard() {
  const navigate = useNavigate();
  const { setCurrentFile, setCurrentTool } = useAppStore();
  const [recentFiles, setRecentFiles] = useState<AppFile[]>([]);
  const [fileManagerTool, setFileManagerTool] = useState<ToolType | null>(null);

  useEffect(() => {
    setRecentFiles(listFiles().slice(0, 6));
  }, []);

  function handleToolClick(tool: (typeof TOOLS)[0]) {
    setCurrentTool(tool.id);
    void navigate({
      to: tool.route as "/word" | "/excel" | "/powerpoint" | "/pdf",
    });
  }

  function handleOpenRecent(file: AppFile) {
    setCurrentFile(file);
    setCurrentTool(file.type);
    const routes: Record<ToolType, string> = {
      word: "/word",
      excel: "/excel",
      powerpoint: "/powerpoint",
      pdf: "/pdf",
    };
    void navigate({ to: routes[file.type] as "/word" });
  }

  return (
    <div className="flex-1 overflow-y-auto" data-ocid="home.page">
      {/* Hero */}
      <section
        className="relative flex flex-col items-center justify-center py-20 px-6 text-center overflow-hidden"
        data-ocid="home.section"
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url('/assets/generated/hero-liquidoffice.dim_1200x600.jpg')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, transparent 50%, oklch(0.13 0.02 280) 100%)",
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative z-10 space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 glass-morphism rounded-full text-sm text-foreground/70 mb-2">
            <Sparkles size={14} className="text-primary" />
            Offline-first productivity suite
          </div>
          <h1 className="font-display text-5xl md:text-6xl font-bold text-foreground tracking-tight">
            Liquid<span className="text-primary">Office</span>
          </h1>
          <p className="text-foreground/60 text-lg max-w-md mx-auto">
            Your complete office suite with a stunning liquid glassmorphism
            interface.
          </p>
        </motion.div>
      </section>

      {/* Tool Launchers */}
      <section className="px-6 pb-8" data-ocid="home.tools.section">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display font-semibold text-lg text-foreground/70 mb-4">
            Applications
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {TOOLS.map((tool, i) => (
              <motion.div
                key={tool.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
                data-ocid={`home.tool.${i + 1}`}
              >
                <button
                  type="button"
                  onClick={() => handleToolClick(tool)}
                  className={cn(
                    "w-full flex flex-col items-center justify-center gap-3 p-6 rounded-2xl",
                    "glass-morphism glass-hover border border-white/10 transition-smooth",
                    tool.accentBg,
                    "group cursor-pointer",
                  )}
                >
                  <span
                    className={cn(
                      "transition-smooth group-hover:scale-110",
                      tool.accent,
                    )}
                  >
                    {tool.icon}
                  </span>
                  <div className="text-center">
                    <p
                      className={cn(
                        "font-display font-semibold text-base",
                        tool.accent,
                      )}
                    >
                      {tool.label}
                    </p>
                    <p className="text-xs text-foreground/50 mt-0.5 leading-tight">
                      {tool.description}
                    </p>
                  </div>
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Files */}
      <section className="px-6 pb-10" data-ocid="home.recent.section">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display font-semibold text-lg text-foreground/70 mb-4 flex items-center gap-2">
            <Clock size={18} className="text-foreground/40" />
            Recent Files
          </h2>
          {recentFiles.length === 0 ? (
            <GlassPanel
              className="p-8 text-center"
              data-ocid="home.recent.empty_state"
            >
              <FileText size={32} className="mx-auto mb-2 text-foreground/20" />
              <p className="text-foreground/40 text-sm">
                No recent files. Open a tool to get started.
              </p>
            </GlassPanel>
          ) : (
            <div className="space-y-2">
              {recentFiles.map((file, i) => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  data-ocid={`home.recent.item.${i + 1}`}
                >
                  <button
                    type="button"
                    onClick={() => handleOpenRecent(file)}
                    className="w-full flex items-center gap-3 px-4 py-3 glass-hover rounded-xl border border-white/5 hover:border-white/15 transition-smooth group"
                  >
                    <span>{TOOL_ICON[file.type]}</span>
                    <span className="flex-1 text-left min-w-0">
                      <span className="text-sm font-medium text-foreground/90 truncate block">
                        {file.name}
                      </span>
                      <span className="text-xs text-foreground/40">
                        {new Date(file.updatedAt).toLocaleDateString(
                          undefined,
                          { month: "short", day: "numeric", year: "numeric" },
                        )}
                      </span>
                    </span>
                    <ChevronRight
                      size={16}
                      className="text-foreground/20 group-hover:text-foreground/50 transition-smooth"
                    />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {fileManagerTool && (
        <FileManager
          open
          tool={fileManagerTool}
          onClose={() => setFileManagerTool(null)}
        />
      )}
    </div>
  );
}

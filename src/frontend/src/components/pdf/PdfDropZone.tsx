import { GlassPanel } from "@/components/GlassPanel";
import { cn } from "@/lib/utils";
import { FileText, Upload } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";

interface PdfDropZoneProps {
  onFile: (file: File) => void;
  className?: string;
}

export function PdfDropZone({ onFile, className }: PdfDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      onFile(file);
    }
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    // reset so same file can be re-selected
    e.target.value = "";
  }

  return (
    <div
      className={cn("flex-1 flex items-center justify-center p-8", className)}
      data-ocid="pdf.empty_state"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className="w-full max-w-md"
      >
        <GlassPanel
          variant={isDragging ? "elevated" : "default"}
          className={cn(
            "flex flex-col items-center justify-center gap-6 p-12 cursor-pointer select-none transition-smooth",
            isDragging && "border-red-400/60 scale-[1.02]",
          )}
          style={{ minHeight: 320 }}
          data-ocid="pdf.dropzone"
        >
          {/* Drop overlay */}
          <div
            className="absolute inset-0 rounded-xl"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => inputRef.current?.click()}
            aria-label="Drop PDF file here or click to browse"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          />

          <motion.div
            animate={
              isDragging ? { scale: 1.15, rotate: -5 } : { scale: 1, rotate: 0 }
            }
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="relative"
          >
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center bg-red-500/20 border border-red-500/30">
              <FileText size={40} className="text-red-400" />
            </div>
            <motion.div
              animate={isDragging ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-red-500/30 border border-red-400/50 flex items-center justify-center"
            >
              <Upload size={12} className="text-red-300" />
            </motion.div>
          </motion.div>

          <div className="text-center space-y-1.5 pointer-events-none">
            <p className="text-foreground/80 font-medium text-lg font-display">
              {isDragging ? "Drop to open PDF" : "Open a PDF file"}
            </p>
            <p className="text-foreground/40 text-sm">
              Drag & drop a PDF here, or click to browse
            </p>
          </div>

          <div className="px-5 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-500/30 transition-smooth pointer-events-none">
            Browse files
          </div>
        </GlassPanel>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleInputChange}
          data-ocid="pdf.file_input"
        />
      </motion.div>
    </div>
  );
}

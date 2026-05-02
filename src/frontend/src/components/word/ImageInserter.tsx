import { GlassPanel } from "@/components/GlassPanel";
import { ImageIcon, Link, Upload, X } from "lucide-react";
import { useRef, useState } from "react";

interface ImageInserterProps {
  onInsert: (src: string, alt?: string) => void;
  onClose: () => void;
}

export function ImageInserter({ onInsert, onClose }: ImageInserterProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"upload" | "url">("upload");
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target?.result as string;
      setPreview(src);
    };
    reader.readAsDataURL(file);
  }

  function handleInsert() {
    const src = tab === "upload" ? preview : url;
    if (src) {
      onInsert(src, alt || undefined);
      onClose();
    }
  }

  const canInsert = tab === "upload" ? !!preview : !!url.trim();

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click is standard modal UX
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.55)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      data-ocid="image-inserter.dialog"
    >
      <GlassPanel variant="elevated" className="w-full max-w-md">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <ImageIcon size={18} className="text-blue-400" />
            <span className="font-semibold text-foreground">Insert Image</span>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-foreground/40 hover:text-foreground transition-smooth p-1 rounded-lg hover:bg-white/10"
            data-ocid="image-inserter.close_button"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Tabs */}
          <div
            className="flex gap-1 p-1 bg-white/5 rounded-lg"
            data-ocid="image-inserter.tab"
          >
            <button
              type="button"
              onClick={() => setTab("upload")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-sm rounded-md transition-smooth ${
                tab === "upload"
                  ? "bg-white/15 text-foreground"
                  : "text-foreground/50 hover:text-foreground"
              }`}
              data-ocid="image-inserter.upload_button"
            >
              <Upload size={14} /> From Device
            </button>
            <button
              type="button"
              onClick={() => setTab("url")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-sm rounded-md transition-smooth ${
                tab === "url"
                  ? "bg-white/15 text-foreground"
                  : "text-foreground/50 hover:text-foreground"
              }`}
              data-ocid="image-inserter.link"
            >
              <Link size={14} /> From URL
            </button>
          </div>

          {tab === "upload" && (
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFile}
              />
              {preview ? (
                <div className="relative">
                  <img
                    src={preview}
                    alt="preview"
                    className="w-full max-h-40 object-contain rounded-lg border border-white/10"
                  />
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white rounded-full p-1 transition-smooth"
                    aria-label="Remove preview"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full py-8 border-2 border-dashed border-white/15 hover:border-white/30 rounded-xl text-foreground/40 hover:text-foreground/60 transition-smooth flex flex-col items-center gap-2"
                  data-ocid="image-inserter.dropzone"
                >
                  <ImageIcon size={28} />
                  <span className="text-sm">Click to pick an image</span>
                </button>
              )}
            </div>
          )}

          {tab === "url" && (
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-blue-400/60 transition-smooth text-sm"
              data-ocid="image-inserter.input"
            />
          )}

          <input
            type="text"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Alt text (optional)"
            className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-blue-400/60 transition-smooth text-sm"
          />

          <button
            type="button"
            onClick={handleInsert}
            disabled={!canInsert}
            className="w-full py-2.5 bg-blue-500/80 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-smooth"
            data-ocid="image-inserter.confirm_button"
          >
            Insert Image
          </button>
        </div>
      </GlassPanel>
    </div>
  );
}

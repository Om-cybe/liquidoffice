import { cn } from "@/lib/utils";
import { forwardRef } from "react";

export type ColumnLayout = 1 | 2 | 3;

interface DocumentEditorProps {
  columnLayout: ColumnLayout;
  onInput: () => void;
  onSelectionChange: () => void;
}

// White A4 document canvas, rendered inside the scrollable glass background.
// The contenteditable div uses rich prose styling.
export const DocumentEditor = forwardRef<HTMLDivElement, DocumentEditorProps>(
  function DocumentEditor({ columnLayout, onInput, onSelectionChange }, ref) {
    return (
      <div
        className="bg-white shadow-2xl shadow-black/50 mx-auto min-h-[1123px] w-full max-w-[794px] px-16 py-16 rounded-sm"
        style={{ color: "#1a1a1a" }}
        data-ocid="word.editor"
      >
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          spellCheck
          onInput={onInput}
          onKeyUp={onSelectionChange}
          onMouseUp={onSelectionChange}
          data-ocid="word.canvas_target"
          className={cn(
            "outline-none min-h-[991px] text-[15px] leading-7 break-words",
            "[&_h1]:text-4xl [&_h1]:font-bold [&_h1]:mb-5 [&_h1]:mt-2 [&_h1]:leading-tight [&_h1]:font-sans",
            "[&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mb-4 [&_h2]:mt-6 [&_h2]:leading-snug [&_h2]:font-sans",
            "[&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mb-3 [&_h3]:mt-4 [&_h3]:font-sans",
            "[&_p]:mb-3 [&_p]:text-inherit",
            "[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ul]:space-y-1",
            "[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_ol]:space-y-1",
            "[&_a]:text-blue-600 [&_a]:underline [&_a]:cursor-pointer",
            "[&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-gray-600 [&_blockquote]:my-4",
            "[&_table]:w-full [&_table]:border-collapse [&_table]:mb-4 [&_table]:text-sm",
            "[&_td]:border [&_td]:border-gray-300 [&_td]:p-2 [&_td]:align-top [&_td]:min-w-[60px]",
            "[&_th]:border [&_th]:border-gray-300 [&_th]:p-2 [&_th]:bg-gray-100 [&_th]:font-semibold",
            "[&_img]:max-w-full [&_img]:h-auto [&_img]:rounded [&_img]:my-2",
            "[&_hr]:border-gray-300 [&_hr]:my-6",
            "[&_.col-2]:columns-2 [&_.col-2]:gap-6",
            "[&_.col-3]:columns-3 [&_.col-3]:gap-6",
            columnLayout === 2 && "columns-2 gap-6",
            columnLayout === 3 && "columns-3 gap-5",
          )}
          style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
        />
      </div>
    );
  },
);

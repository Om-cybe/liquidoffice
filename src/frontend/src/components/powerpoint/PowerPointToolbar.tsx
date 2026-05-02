import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/components/Toolbar";
import { cn } from "@/lib/utils";
import { usePresentationStore } from "@/store/usePresentationStore";
import {
  Circle,
  Download,
  FilePlus,
  ImageIcon,
  Play,
  Redo2,
  Save,
  Square,
  Trash2,
  Type,
  Undo2,
  Upload,
} from "lucide-react";
import { useState } from "react";

interface PowerPointToolbarProps {
  onSave: () => void;
  onNew: () => void;
  onExport: () => void;
  onImport: () => void;
  isDirty: boolean;
}

export function PowerPointToolbar({
  onSave,
  onNew,
  onExport,
  onImport,
  isDirty,
}: PowerPointToolbarProps) {
  const {
    activeSlideIndex,
    addElement,
    addSlide: _addSlide,
    deleteSlide,
    presentation,
    setPresentationMode,
    undo,
    redo,
    canUndo,
    canRedo,
  } = usePresentationStore();

  // insert menu state reserved for future use
  const [_insertMenuOpen, _setInsertMenuOpen] = useState(false);

  const handleInsertText = () => {
    addElement(activeSlideIndex, {
      type: "text",
      x: 100,
      y: 100,
      width: 400,
      height: 60,
      content: "New text box",
      fontSize: 24,
      fontColor: "#ffffff",
      opacity: 1,
    });
    _setInsertMenuOpen(false);
  };

  const handleInsertRect = () => {
    addElement(activeSlideIndex, {
      type: "rect",
      x: 200,
      y: 150,
      width: 200,
      height: 120,
      fillColor: "rgba(129,140,248,0.2)",
      borderColor: "rgba(129,140,248,0.6)",
      borderWidth: 2,
      opacity: 1,
    });
    _setInsertMenuOpen(false);
  };

  const handleInsertCircle = () => {
    addElement(activeSlideIndex, {
      type: "circle",
      x: 250,
      y: 160,
      width: 150,
      height: 150,
      fillColor: "rgba(56,189,248,0.2)",
      borderColor: "rgba(56,189,248,0.5)",
      borderWidth: 2,
      opacity: 1,
    });
    _setInsertMenuOpen(false);
  };

  const handleInsertImage = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const src = ev.target?.result as string;
        addElement(activeSlideIndex, {
          type: "image",
          x: 100,
          y: 80,
          width: 300,
          height: 200,
          src,
          opacity: 1,
        });
      };
      reader.readAsDataURL(file);
    };
    input.click();
    _setInsertMenuOpen(false);
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* File ops */}
      <Toolbar>
        <ToolbarGroup>
          <ToolbarButton
            label="New presentation"
            onClick={onNew}
            data-ocid="ppt.new_button"
          >
            <FilePlus size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Save"
            onClick={onSave}
            active={isDirty}
            data-ocid="ppt.save_button"
            className={cn(isDirty && "text-orange-400 hover:text-orange-300")}
          >
            <Save size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Export JSON"
            onClick={onExport}
            data-ocid="ppt.export_button"
          >
            <Download size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Import JSON"
            onClick={onImport}
            data-ocid="ppt.import_button"
          >
            <Upload size={15} />
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>

      {/* Undo / Redo */}
      <Toolbar>
        <ToolbarGroup>
          <ToolbarButton
            label="Undo"
            onClick={undo}
            disabled={!canUndo}
            data-ocid="ppt.undo_button"
          >
            <Undo2 size={15} />
          </ToolbarButton>
          <ToolbarButton
            label="Redo"
            onClick={redo}
            disabled={!canRedo}
            data-ocid="ppt.redo_button"
          >
            <Redo2 size={15} />
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>

      {/* Insert */}
      <div className="relative">
        <Toolbar>
          <ToolbarGroup>
            <ToolbarButton
              label="Insert text box"
              onClick={handleInsertText}
              data-ocid="ppt.insert_text_button"
            >
              <Type size={15} />
            </ToolbarButton>
            <ToolbarButton
              label="Insert rectangle"
              onClick={handleInsertRect}
              data-ocid="ppt.insert_rect_button"
            >
              <Square size={15} />
            </ToolbarButton>
            <ToolbarButton
              label="Insert circle"
              onClick={handleInsertCircle}
              data-ocid="ppt.insert_circle_button"
            >
              <Circle size={15} />
            </ToolbarButton>
            <ToolbarButton
              label="Insert image from device"
              onClick={handleInsertImage}
              data-ocid="ppt.insert_image_button"
            >
              <ImageIcon size={15} />
            </ToolbarButton>
          </ToolbarGroup>
        </Toolbar>
      </div>

      {/* Slide ops */}
      <Toolbar>
        <ToolbarGroup>
          <ToolbarButton
            label="Delete slide"
            onClick={() => deleteSlide(activeSlideIndex)}
            disabled={presentation.slides.length <= 1}
            data-ocid="ppt.delete_slide_button"
            className="hover:text-red-400"
          >
            <Trash2 size={15} />
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>

      {/* Present */}
      <Toolbar>
        <ToolbarGroup>
          <ToolbarButton
            label="Presentation mode"
            onClick={() => setPresentationMode(true)}
            data-ocid="ppt.present_button"
            className="text-orange-400 hover:text-orange-300"
          >
            <Play size={15} />
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>
    </div>
  );
}

import type { AppFile, ToolType } from "../store/useAppStore";

const STORAGE_KEY = "liquidoffice-files";

function getAllFiles(): Record<string, AppFile> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, AppFile>) : {};
  } catch {
    return {};
  }
}

function setAllFiles(files: Record<string, AppFile>): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
}

export function saveFile(
  name: string,
  type: ToolType,
  content: string,
  existingId?: string,
): AppFile {
  const files = getAllFiles();
  const id =
    existingId ??
    `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const now = Date.now();
  const file: AppFile = {
    id,
    name,
    type,
    content,
    createdAt: files[id]?.createdAt ?? now,
    updatedAt: now,
  };
  files[id] = file;
  setAllFiles(files);
  return file;
}

export function loadFile(id: string): AppFile | null {
  const files = getAllFiles();
  return files[id] ?? null;
}

export function listFiles(type?: ToolType): AppFile[] {
  const files = getAllFiles();
  const all = Object.values(files).sort((a, b) => b.updatedAt - a.updatedAt);
  return type ? all.filter((f) => f.type === type) : all;
}

export function deleteFile(id: string): void {
  const files = getAllFiles();
  delete files[id];
  setAllFiles(files);
}

const EXT_MAP: Record<ToolType, string> = {
  word: "html",
  excel: "json",
  powerpoint: "json",
  pdf: "html",
};

const MIME_MAP: Record<ToolType, string> = {
  word: "text/html",
  excel: "application/json",
  powerpoint: "application/json",
  pdf: "text/html",
};

export function exportFileAsDownload(file: AppFile): void {
  const ext = EXT_MAP[file.type];
  const mime = MIME_MAP[file.type];
  const blob = new Blob([file.content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${file.name}.${ext}`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importFileFromDisk(): Promise<{
  name: string;
  content: string;
}> {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".html,.txt,.json,.csv,.md";
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) {
        reject(new Error("No file selected"));
        return;
      }
      const content = await f.text();
      resolve({ name: f.name.replace(/\.[^.]+$/, ""), content });
    };
    input.oncancel = () => reject(new Error("Cancelled"));
    input.click();
  });
}

import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface FileRecord {
    content: string;
    metadata: FileMetadata;
}
export interface FileMetadata {
    id: bigint;
    name: string;
    createdAt: bigint;
    size: bigint;
    updatedAt: bigint;
    toolType: ToolType;
}
export interface CreateFileArgs {
    content: string;
    name: string;
    toolType: ToolType;
}
export interface UpdateFileArgs {
    id: bigint;
    content: string;
    name: string;
}
export enum ToolType {
    word = "word",
    excel = "excel",
    powerpoint = "powerpoint"
}
export interface backendInterface {
    createFile(args: CreateFileArgs): Promise<FileMetadata | null>;
    deleteFile(id: bigint): Promise<boolean>;
    getFile(id: bigint): Promise<FileRecord | null>;
    listFiles(): Promise<Array<FileMetadata>>;
    updateFile(args: UpdateFileArgs): Promise<boolean>;
}

import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface AskResponse {
    answer: string;
    sourceChunks: Array<string>;
}
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Reply {
    repliedAt: Timestamp;
    replyText: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type UserId = Principal;
export type MaterialId = bigint;
export interface Material {
    id: MaterialId;
    topic: string;
    subject: string;
    blob: ExternalBlob;
    fileType: FileType;
    filename: string;
    uploadedAt: Timestamp;
    uploadedBy: UserId;
}
export interface Doubt {
    id: DoubtId;
    postedAt: Timestamp;
    upvoteCount: bigint;
    subject: string;
    text: string;
    replies: Array<Reply>;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface YoutubeSession {
    sessionKey: string;
    createdAt: Timestamp;
    summary?: string;
    keyPoints: Array<string>;
    videoUrl: string;
    transcript: string;
}
export interface DoubtPage {
    total: bigint;
    doubts: Array<Doubt>;
}
export type DoubtId = bigint;
export interface UserProfile {
    id: UserId;
    displayName: string;
    createdAt: Timestamp;
    role: UserRole;
}
export type FileType = {
    __kind__: "doc";
    doc: null;
} | {
    __kind__: "pdf";
    pdf: null;
} | {
    __kind__: "txt";
    txt: null;
} | {
    __kind__: "other";
    other: string;
};
export enum UserRole {
    teacher = "teacher",
    student = "student"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    askSyllabus(question: string, subject: string, queryEmbedding: Array<number>): Promise<AskResponse>;
    askYoutube(question: string, sessionKey: string): Promise<AskResponse>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    clearYoutubeSession(sessionKey: string): Promise<void>;
    deleteMaterial(id: MaterialId): Promise<boolean>;
    fetchAndStoreTranscript(sessionKey: string, videoUrl: string): Promise<YoutubeSession>;
    generateYoutubeSummary(sessionKey: string): Promise<YoutubeSession>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getDoubt(doubtId: DoubtId): Promise<Doubt | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getYoutubeSession(sessionKey: string): Promise<YoutubeSession | null>;
    isCallerAdmin(): Promise<boolean>;
    listDoubts(page: bigint, pageSize: bigint): Promise<DoubtPage>;
    listMaterials(subjectFilter: string | null): Promise<Array<Material>>;
    postDoubt(text: string, subject: string): Promise<Doubt>;
    registerProfile(role: UserRole, displayName: string): Promise<UserProfile>;
    replyToDoubt(doubtId: DoubtId, replyText: string): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setOpenAIKey(key: string): Promise<void>;
    storeChunks(materialId: MaterialId, chunkTexts: Array<string>, embeddings: Array<Array<number>>): Promise<bigint>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateDisplayName(newName: string): Promise<void>;
    uploadMaterial(subject: string, topic: string, filename: string, blob: ExternalBlob, fileType: FileType): Promise<Material>;
    upvoteDoubt(doubtId: DoubtId): Promise<boolean>;
}

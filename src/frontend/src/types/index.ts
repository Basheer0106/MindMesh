import type {
  AskResponse,
  Doubt,
  DoubtId,
  DoubtPage,
  FileType,
  Material,
  MaterialId,
  Reply,
  Timestamp,
  UserId,
  UserProfile,
  UserRole,
  YoutubeSession,
} from "../backend";

export type {
  UserProfile,
  UserRole,
  Material,
  MaterialId,
  Doubt,
  DoubtId,
  DoubtPage,
  Reply,
  AskResponse,
  YoutubeSession,
  FileType,
  Timestamp,
  UserId,
};

export type AskMode = "syllabus" | "youtube";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sourceChunks?: string[];
  timestamp: number;
}

export interface MaterialUploadInput {
  subject: string;
  topic: string;
  filename: string;
  file: File;
}

export interface NavItem {
  label: string;
  path: string;
  icon: string;
}

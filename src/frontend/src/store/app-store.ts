import { create } from "zustand";
import type { AskMode, ChatMessage } from "../types";

interface AppState {
  currentMode: AskMode;
  currentSubject: string;
  currentTopic: string;
  chatHistory: ChatMessage[];
  youtubeSessionKey: string | null;
  sidebarOpen: boolean;

  setMode: (mode: AskMode) => void;
  setSubject: (subject: string) => void;
  setTopic: (topic: string) => void;
  addMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  setYoutubeSessionKey: (key: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentMode: "syllabus",
  currentSubject: "",
  currentTopic: "",
  chatHistory: [],
  youtubeSessionKey: null,
  sidebarOpen: true,

  setMode: (mode) => set({ currentMode: mode, chatHistory: [] }),
  setSubject: (subject) => set({ currentSubject: subject }),
  setTopic: (topic) => set({ currentTopic: topic }),
  addMessage: (message) =>
    set((state) => ({ chatHistory: [...state.chatHistory, message] })),
  clearChat: () => set({ chatHistory: [] }),
  setYoutubeSessionKey: (key) => set({ youtubeSessionKey: key }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));

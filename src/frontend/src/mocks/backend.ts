import type { backendInterface } from "../backend.d.ts";
import { UserRole, UserRole__1 } from "../backend";

// Mock Principal-like object
const mockPrincipalStr = "2vxsx-fae";
const mockPrincipal = {
  toString: () => mockPrincipalStr,
  toText: () => mockPrincipalStr,
  isAnonymous: () => false,
} as any;

const mockProfile = {
  id: mockPrincipal,
  displayName: "Prof. Sarah Johnson",
  createdAt: BigInt(Date.now()) * BigInt(1_000_000),
  role: UserRole.teacher,
};

const mockDoubts = [
  {
    id: BigInt(1),
    postedAt: BigInt(Date.now() - 3600000) * BigInt(1_000_000),
    upvoteCount: BigInt(12),
    subject: "Mathematics",
    text: "Can someone explain the chain rule for differentiation? I keep getting confused when there are multiple nested functions.",
    replies: [
      {
        repliedAt: BigInt(Date.now() - 1800000) * BigInt(1_000_000),
        replyText: "The chain rule states that for f(g(x)), the derivative is f'(g(x)) * g'(x). Think of it as working from the outside in.",
      },
    ],
  },
  {
    id: BigInt(2),
    postedAt: BigInt(Date.now() - 7200000) * BigInt(1_000_000),
    upvoteCount: BigInt(8),
    subject: "Physics",
    text: "What is the difference between speed and velocity? When should I use each one in problem solving?",
    replies: [],
  },
  {
    id: BigInt(3),
    postedAt: BigInt(Date.now() - 10800000) * BigInt(1_000_000),
    upvoteCount: BigInt(5),
    subject: "Computer Science",
    text: "I'm struggling to understand recursion. Can you give a simple real-world analogy?",
    replies: [],
  },
];

const mockMaterials = [
  {
    id: BigInt(1),
    topic: "Differentiation",
    subject: "Mathematics",
    blob: { getDirectURL: () => "", getBytes: async () => new Uint8Array(), withUploadProgress: (fn: any) => ({}) } as any,
    fileType: { __kind__: "pdf" as const, pdf: null },
    filename: "calculus-notes-chapter3.pdf",
    uploadedAt: BigInt(Date.now() - 86400000) * BigInt(1_000_000),
    uploadedBy: mockPrincipal,
  },
  {
    id: BigInt(2),
    topic: "Newton's Laws",
    subject: "Physics",
    blob: { getDirectURL: () => "", getBytes: async () => new Uint8Array(), withUploadProgress: (fn: any) => ({}) } as any,
    fileType: { __kind__: "txt" as const, txt: null },
    filename: "physics-unit2-notes.txt",
    uploadedAt: BigInt(Date.now() - 172800000) * BigInt(1_000_000),
    uploadedBy: mockPrincipal,
  },
];

export const mockBackend: backendInterface = {
  _immutableObjectStorageBlobsAreLive: async (hashes) =>
    hashes.map(() => true),

  _immutableObjectStorageBlobsToDelete: async () => [],

  _immutableObjectStorageConfirmBlobDeletion: async () => undefined,

  _immutableObjectStorageCreateCertificate: async (blobHash) => ({
    method: "GET",
    blob_hash: blobHash,
  }),

  _immutableObjectStorageRefillCashier: async () => ({
    success: true,
    topped_up_amount: BigInt(0),
  }),

  _immutableObjectStorageUpdateGatewayPrincipals: async () => undefined,

  _initializeAccessControl: async () => undefined,

  askSyllabus: async (question, subject, queryEmbedding) => ({
    answer: `Based on the uploaded ${subject} materials: The concept you're asking about is explained in detail in Chapter 3. According to the syllabus, this topic covers fundamental principles that form the basis of further study. The key insight is that understanding the underlying mechanism helps in applying the formula correctly.`,
    sourceChunks: [
      `From Chapter 3, Section 2: "The fundamental theorem establishes the relationship between..."`,
      `From Lecture Notes Week 4: "When solving problems of this type, always consider..."`,
    ],
  }),

  askYoutube: async (question, sessionKey) => ({
    answer: `From the video transcript: The instructor explains this concept at the 4:32 mark, stating that the key principle is to break the problem into smaller steps. They demonstrate with a worked example showing how to approach similar questions systematically.`,
    sourceChunks: [
      `[4:32] "Let me show you how to break this down step by step..."`,
      `[7:15] "The important thing to remember here is that..."`,
    ],
  }),

  assignCallerUserRole: async () => undefined,

  clearYoutubeSession: async () => undefined,

  deleteMaterial: async () => true,

  fetchAndStoreTranscript: async (sessionKey, videoUrl) => ({
    sessionKey,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    summary: "This video covers the fundamental concepts of calculus, focusing on derivatives and their real-world applications in physics and engineering.",
    keyPoints: [
      "Derivatives measure rate of change",
      "The power rule: d/dx(x^n) = nx^(n-1)",
      "Chain rule for composite functions",
      "Applications in velocity and acceleration",
    ],
    videoUrl,
    transcript: "Welcome to today's lecture on calculus. We'll be exploring derivatives and their applications...",
  }),

  generateYoutubeSummary: async (sessionKey) => ({
    sessionKey,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    summary: "This video provides a comprehensive introduction to calculus derivatives, covering the power rule, chain rule, and practical applications in physics.",
    keyPoints: [
      "Introduction to rate of change",
      "Power rule and basic differentiation",
      "Chain rule for nested functions",
      "Real-world applications in velocity",
    ],
    videoUrl: "https://youtube.com/watch?v=example",
    transcript: "Full transcript of the educational video content about calculus and derivatives...",
  }),

  getCallerUserProfile: async () => mockProfile,

  getCallerUserRole: async () => UserRole__1.user,

  getDoubt: async (doubtId) => mockDoubts.find((d) => d.id === doubtId) ?? null,

  getUserProfile: async () => mockProfile,

  getYoutubeSession: async (sessionKey) => null,

  isCallerAdmin: async () => false,

  listDoubts: async (page, pageSize) => ({
    total: BigInt(mockDoubts.length),
    doubts: mockDoubts,
  }),

  listMaterials: async (subjectFilter) =>
    subjectFilter
      ? mockMaterials.filter((m) => m.subject === subjectFilter)
      : mockMaterials,

  postDoubt: async (text, subject) => ({
    id: BigInt(Date.now()),
    postedAt: BigInt(Date.now()) * BigInt(1_000_000),
    upvoteCount: BigInt(0),
    subject,
    text,
    replies: [],
  }),

  registerProfile: async (role, displayName) => ({
    id: mockPrincipal,
    displayName,
    createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    role,
  }),

  replyToDoubt: async () => true,

  saveCallerUserProfile: async () => undefined,

  setOpenAIKey: async () => undefined,

  storeChunks: async () => BigInt(0),

  transform: async (input) => ({
    status: BigInt(200),
    body: new Uint8Array(),
    headers: [],
  }),

  updateDisplayName: async () => undefined,

  uploadMaterial: async (subject, topic, filename, blob, fileType) => ({
    id: BigInt(Date.now()),
    topic,
    subject,
    blob,
    fileType,
    filename,
    uploadedAt: BigInt(Date.now()) * BigInt(1_000_000),
    uploadedBy: mockPrincipal,
  }),

  upvoteDoubt: async () => true,
};

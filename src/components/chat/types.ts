export interface ChatModelOption {
  id: string;
  name: string;
  description: string;
  badge: string;
  icon?: string;
}

export interface ChatThreadItem {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
  pinned?: boolean;
}

export interface ChatSettings {
  model: string;
  systemInstruction: string;
  temperature: number;
  enableSearch: boolean;
  theme: "light" | "dark" | "auto";
  primaryColor: string;
  useMockBackend?: boolean;
}

export const DEFAULT_MODELS: ChatModelOption[] = [
  {
    id: "gemini-3.7-flash",
    name: "Gemini 3.7 Flash",
    description:
      "Fast, highly balanced multi-modal intelligence for all everyday tasks",
    badge: "Recommended",
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash Lite",
    description: "Ultra-fast response with lowest latency for quick questions",
    badge: "Ultra Fast",
  },
  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro",
    description: "Deep reasoning, complex code architecture, math and research",
    badge: "Pro Reasoning",
  },
];

export const DEFAULT_SETTINGS: ChatSettings = {
  model: "gemini-3.7-flash",
  systemInstruction:
    "You are an expert AI assistant. Provide helpful, accurate, well-formatted answers with clear Markdown, code snippets with syntax highlighting, and friendly explanations.",
  temperature: 0.7,
  enableSearch: false,
  theme: "light",
  primaryColor: "#1677ff",
  useMockBackend: true,
};

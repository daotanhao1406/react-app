import React, { useState } from "react";
import { theme as antTheme } from "antd";
import {
  AssistantRuntimeProvider,
  type ThreadMessageLike,
} from "@assistant-ui/react";
import { useGeminiChatRuntime } from "./gemini-runtime";
import { Sidebar } from "./sidebar";
import { ChatThreadView } from "./chat-thread";
import { SettingsModal } from "./settings-modal";
import { AttachmentProvider } from "./attachment";
import {
  DEFAULT_MODELS,
  DEFAULT_SETTINGS,
  type ChatSettings,
  type ChatThreadItem,
} from "./types";

const { useToken } = antTheme;

const INITIAL_THREADS: ChatThreadItem[] = [
  {
    id: "welcome-thread",
    title: "General AI Assistant",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messageCount: 0,
    pinned: true,
  },
  {
    id: "react-antd-chat",
    title: "React + Ant Design Q&A",
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now() - 3600000,
    messageCount: 0,
  },
];

export default function ChatLayout() {
  const { token } = useToken();

  // Danh sách hội thoại (threads list)
  const [threads, setThreads] = useState<ChatThreadItem[]>(INITIAL_THREADS);

  // ThreadId đang active
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_THREADS[0].id,
  );

  // STATE CHA BÊN NGOÀI: Lưu trữ mảng tin nhắn của từng threadId trong bộ nhớ (In-memory)
  // Khi chuyển đổi qua lại giữa các conversations, tin nhắn không bị mất
  // Khi F5 / refresh page, state này sẽ được khởi tạo mới lại hoàn toàn
  const [threadMessages, setThreadMessages] = useState<
    Record<string, ThreadMessageLike[]>
  >({});

  // Cấu hình AI Assistant
  const [settings, setSettings] = useState<ChatSettings>(DEFAULT_SETTINGS);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Handler cập nhật mảng tin nhắn cho thread tương ứng
  const handleUpdateMessages = (
    threadId: string,
    messages: ThreadMessageLike[],
  ) => {
    setThreadMessages((prev) => ({
      ...prev,
      [threadId]: messages,
    }));

    // Cập nhật số lượng tin nhắn trong danh sách threads
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messageCount: messages.length,
              updatedAt: Date.now(),
            }
          : t,
      ),
    );
  };

  // Tự động đổi tên tiêu đề chat theo prompt đầu tiên nếu là New Chat
  const handleUpdateThreadTitle = (threadId: string, title: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, title, updatedAt: Date.now() } : t,
      ),
    );
  };

  // Tạo cuộc hội thoại mới
  const handleNewThread = () => {
    const newId = "thread-" + Date.now();
    const newThread: ChatThreadItem = {
      id: newId,
      title: "New Conversation",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newId);
  };

  // Xóa 1 cuộc hội thoại
  const handleDeleteThread = (id: string) => {
    // Xóa tin nhắn trong state cha
    setThreadMessages((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    setThreads((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (activeThreadId === id) {
        if (next.length > 0) {
          setActiveThreadId(next[0].id);
        } else {
          const freshId = "thread-" + Date.now();
          const freshThread: ChatThreadItem = {
            id: freshId,
            title: "New Chat",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            messageCount: 0,
          };
          setActiveThreadId(freshId);
          return [freshThread];
        }
      }
      return next;
    });
  };

  // Đổi tên cuộc hội thoại
  const handleRenameThread = (id: string, newTitle: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, title: newTitle, updatedAt: Date.now() } : t,
      ),
    );
  };

  // Ghim cuộc hội thoại lên đầu
  const handlePinThread = (id: string) => {
    setThreads((prev) =>
      prev
        .map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t))
        .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)),
    );
  };

  // Xóa toàn bộ lịch sử
  const handleClearAllThreads = () => {
    const freshId = "thread-" + Date.now();
    const freshThread: ChatThreadItem = {
      id: freshId,
      title: "New Conversation",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messageCount: 0,
    };
    setThreadMessages({});
    setThreads([freshThread]);
    setActiveThreadId(freshId);
  };

  const currentMessages = threadMessages[activeThreadId] || [];

  return (
    <AttachmentProvider>
      <div
        id="chat-app-root"
        className="h-screen w-screen flex overflow-hidden select-none"
        style={{
          backgroundColor: token.colorBgLayout,
          color: token.colorText,
        }}
      >
        {/* Left Sidebar */}
        <Sidebar
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={(id) => setActiveThreadId(id)}
          onNewThread={handleNewThread}
          onDeleteThread={handleDeleteThread}
          onRenameThread={handleRenameThread}
          onPinThread={handlePinThread}
          onClearAllThreads={handleClearAllThreads}
          onOpenSettings={() => setSettingsOpen(true)}
          settings={settings}
          collapsed={sidebarCollapsed}
        />

        {/* Main Chat Thread Area - Sử dụng state cha threadMessages */}
        <ThreadRuntimeWrapper
          key={activeThreadId}
          threadId={activeThreadId}
          messages={currentMessages}
          onUpdateMessages={handleUpdateMessages}
          onUpdateThreadTitle={handleUpdateThreadTitle}
          settings={settings}
          models={DEFAULT_MODELS}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          onOpenSettings={() => setSettingsOpen(true)}
          onUpdateSettings={(newSettings) => setSettings(newSettings)}
        />

        {/* AI Settings Modal */}
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          settings={settings}
          onSave={(newSettings) => setSettings(newSettings)}
          models={DEFAULT_MODELS}
        />
      </div>
    </AttachmentProvider>
  );
}

// Component bọc AssistantRuntimeProvider kết nối với state cha
const ThreadRuntimeWrapper: React.FC<{
  threadId: string;
  messages: ThreadMessageLike[];
  onUpdateMessages: (threadId: string, messages: ThreadMessageLike[]) => void;
  onUpdateThreadTitle: (threadId: string, title: string) => void;
  settings: ChatSettings;
  models: typeof DEFAULT_MODELS;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
  onUpdateSettings: (newSettings: ChatSettings) => void;
}> = ({
  threadId,
  messages,
  onUpdateMessages,
  onUpdateThreadTitle,
  settings,
  models,
  sidebarCollapsed,
  onToggleSidebar,
  onOpenSettings,
  onUpdateSettings,
}) => {
  const runtime = useGeminiChatRuntime({
    threadId,
    messages,
    onUpdateMessages,
    onUpdateThreadTitle,
    settings,
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ChatThreadView
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={onToggleSidebar}
        onOpenSettings={onOpenSettings}
        models={models}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />
    </AssistantRuntimeProvider>
  );
};

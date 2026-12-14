import { useState, useRef } from "react";
import {
  useExternalStoreRuntime,
  type ThreadMessageLike,
  type AppendMessage,
} from "@assistant-ui/react";
import type { ChatSettings } from "./types";
import { getMockAnswer } from "./mock-responses";

// Helper delay to simulate natural AI streaming response
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export interface GeminiChatRuntimeProps {
  threadId: string;
  messages: ThreadMessageLike[];
  onUpdateMessages: (threadId: string, messages: ThreadMessageLike[]) => void;
  onUpdateThreadTitle?: (threadId: string, title: string) => void;
  settings: ChatSettings;
}

export function useGeminiChatRuntime({
  threadId,
  messages,
  onUpdateMessages,
  onUpdateThreadTitle,
  settings: _settings,
}: GeminiChatRuntimeProps) {
  const [isRunning, setIsRunning] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const runtime = useExternalStoreRuntime<ThreadMessageLike>({
    messages,
    convertMessage: (msg) => msg,
    setMessages: (newMessages) => {
      onUpdateMessages(threadId, [...newMessages]);
    },
    isRunning,
    onCancel: async () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      setIsRunning(false);
    },
    onNew: async (message: AppendMessage) => {
      const userContent = message.content;
      let promptText = "";

      if (typeof userContent === "string") {
        promptText = userContent;
      } else if (Array.isArray(userContent)) {
        promptText = userContent
          .map((c: any) => (typeof c === "string" ? c : c.text || ""))
          .join(" ");
      }

      // If this is the first interaction in this conversation, auto-generate a meaningful title
      if (messages.length === 0 && promptText.trim() && onUpdateThreadTitle) {
        const generatedTitle =
          promptText.length > 28 ? promptText.slice(0, 26) + "..." : promptText;
        onUpdateThreadTitle(threadId, generatedTitle);
      }

      const userMsg: ThreadMessageLike = {
        id: "msg-" + Date.now(),
        role: "user",
        content: userContent,
        createdAt: new Date(),
      };

      const assistantMsgId = "asst-" + (Date.now() + 1);
      const assistantMsg: ThreadMessageLike = {
        id: assistantMsgId,
        role: "assistant",
        content: [{ type: "text" as const, text: "" }],
        createdAt: new Date(),
      };

      let currentList: ThreadMessageLike[] = [
        ...messages,
        userMsg,
        assistantMsg,
      ];
      onUpdateMessages(threadId, currentList);

      setIsRunning(true);
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      try {
        const fullReply = getMockAnswer(promptText);
        await delay(250);

        const tokens = fullReply.split(/(\s+)/);
        let accumulatedText = "";

        for (let i = 0; i < tokens.length; i++) {
          if (abortController.signal.aborted) break;
          accumulatedText += tokens[i];

          if (i % 2 === 0 || i === tokens.length - 1) {
            currentList = currentList.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: [{ type: "text" as const, text: accumulatedText }],
                  }
                : m,
            );
            onUpdateMessages(threadId, currentList);
            await delay(Math.floor(Math.random() * 15) + 10);
          }
        }
      } catch (err) {
        console.error("Runtime stream error:", err);
      } finally {
        setIsRunning(false);
        abortControllerRef.current = null;
      }
    },
    onReload: async () => {
      if (messages.length === 0) return;

      const lastUserMsg = [...messages]
        .reverse()
        .find((m) => m.role === "user");
      if (!lastUserMsg) return;

      let promptText = "";
      if (typeof lastUserMsg.content === "string") {
        promptText = lastUserMsg.content;
      } else if (Array.isArray(lastUserMsg.content)) {
        promptText = lastUserMsg.content
          .map((c: any) => (typeof c === "string" ? c : c.text || ""))
          .join(" ");
      }

      const lastMsg = messages[messages.length - 1];
      const assistantMsgId =
        lastMsg.role === "assistant" && lastMsg.id
          ? lastMsg.id
          : "asst-" + Date.now();

      let currentList: ThreadMessageLike[] = messages.map((m) =>
        m.id === assistantMsgId
          ? { ...m, content: [{ type: "text" as const, text: "" }] }
          : m,
      );

      if (!messages.some((m) => m.id === assistantMsgId)) {
        currentList = [
          ...currentList,
          {
            id: assistantMsgId,
            role: "assistant",
            content: [{ type: "text" as const, text: "" }],
            createdAt: new Date(),
          },
        ];
      }

      onUpdateMessages(threadId, currentList);
      setIsRunning(true);
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      try {
        const fullReply = getMockAnswer(promptText);
        await delay(250);

        const tokens = fullReply.split(/(\s+)/);
        let accumulatedText = "";

        for (let i = 0; i < tokens.length; i++) {
          if (abortController.signal.aborted) break;
          accumulatedText += tokens[i];

          if (i % 2 === 0 || i === tokens.length - 1) {
            currentList = currentList.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: [{ type: "text" as const, text: accumulatedText }],
                  }
                : m,
            );
            onUpdateMessages(threadId, currentList);
            await delay(Math.floor(Math.random() * 15) + 10);
          }
        }
      } catch (err) {
        console.error("Runtime stream error:", err);
      } finally {
        setIsRunning(false);
        abortControllerRef.current = null;
      }
    },
  });

  return runtime;
}

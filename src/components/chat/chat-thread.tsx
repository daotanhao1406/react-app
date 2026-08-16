import React, { useState, type FC, type ReactNode } from "react";
import {
  ActionBarPrimitive,
  AuiIf,
  type AssistantState,
  BranchPickerPrimitive,
  ComposerPrimitive,
  ErrorPrimitive,
  groupPartByType,
  MessagePrimitive,
  ThreadPrimitive,
  useAui,
  useAuiState,
} from "@assistant-ui/react";
import {
  Button,
  Dropdown,
  Tooltip,
  message as antMessage,
  Tag,
  Typography,
  theme,
} from "antd";
import type { MenuProps } from "antd";
import {
  ArrowUpOutlined,
  DownOutlined,
  CopyOutlined,
  CheckOutlined,
  ReloadOutlined,
  MoreOutlined,
  DownloadOutlined,
  EditOutlined,
  LeftOutlined,
  RightOutlined,
  CloudOutlined,
  CodeOutlined,
  BarChartOutlined,
  BulbOutlined,
  ShareAltOutlined,
  SettingOutlined,
  AudioOutlined,
  AudioMutedOutlined,
  StopOutlined,
  SoundOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  RobotOutlined,
} from "@ant-design/icons";

import { TooltipIconButton } from "./tooltip-icon-button";
import { MarkdownText } from "./markdown-text";
import { DotMatrix } from "./dot-matrix";
import { MessageTiming } from "./message-timing";
import { Reasoning } from "./reasoning";
import { ModelSelector } from "./model-selector";
import {
  ComposerAddAttachment,
  ComposerAttachments,
  UserMessageAttachments,
} from "./attachment";
import { ComposerQuotePreview, QuoteBlock, SelectionToolbar } from "./quote";
import { DirectiveText } from "./directive-text";
import type { ChatModelOption, ChatSettings } from "./types";

const { Text } = Typography;
const { useToken } = theme;

interface ChatThreadViewProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
  models: ChatModelOption[];
  settings: ChatSettings;
  onUpdateSettings: (newSettings: ChatSettings) => void;
}

const ThreadTitle: FC<{ modelName: string }> = ({ modelName }) => {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <Text strong className="text-sm truncate">
        AI Chat Session
      </Text>
      <Tag color="blue" className="text-[10px] m-0 hidden sm:inline-flex">
        {modelName}
      </Tag>
    </div>
  );
};

const Header: FC<{
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenSettings: () => void;
  currentModelName: string;
}> = ({
  sidebarCollapsed,
  onToggleSidebar,
  onOpenSettings,
  currentModelName,
}) => {
  const { token } = useToken();

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    antMessage.success("Chat app link copied to clipboard!");
  };

  return (
    <header
      className="flex h-13 shrink-0 items-center justify-between gap-2 px-4 border-b z-10"
      style={{
        backgroundColor: token.colorBgContainer,
        borderColor: token.colorBorderSecondary,
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <TooltipIconButton
          tooltip={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          side="bottom"
          onClick={onToggleSidebar}
          className="size-8"
          style={{ color: token.colorTextSecondary }}
        >
          {sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </TooltipIconButton>

        <ThreadTitle modelName={currentModelName} />
      </div>

      <div className="flex items-center gap-1.5">
        <TooltipIconButton
          tooltip="Share App"
          side="bottom"
          onClick={handleShare}
          className="size-8"
          style={{ color: token.colorTextSecondary }}
        >
          <ShareAltOutlined />
        </TooltipIconButton>

        <TooltipIconButton
          tooltip="Settings"
          side="bottom"
          onClick={onOpenSettings}
          className="size-8"
          style={{ color: token.colorTextSecondary }}
        >
          <SettingOutlined />
        </TooltipIconButton>
      </div>
    </header>
  );
};

const isNewChatView = (s: AssistantState) =>
  s.thread.messages.length === 0 &&
  (!s.thread.isLoading || s.threads.isLoading);

export const ChatThreadView: FC<ChatThreadViewProps> = ({
  sidebarCollapsed,
  onToggleSidebar,
  onOpenSettings,
  models,
  settings,
  onUpdateSettings,
}) => {
  const { token } = useToken();
  const currentModel =
    models.find((m) => m.id === settings.model)?.name || settings.model;

  return (
    <div
      className="flex flex-1 flex-col h-full overflow-hidden"
      style={{
        backgroundColor: token.colorBgLayout,
        color: token.colorText,
      }}
    >
      <Header
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={onToggleSidebar}
        onOpenSettings={onOpenSettings}
        currentModelName={currentModel}
      />
      <main className="flex-1 overflow-hidden relative">
        <ThreadContent
          models={models}
          settings={settings}
          onUpdateSettings={onUpdateSettings}
        />
      </main>
    </div>
  );
};

const ThreadContent: FC<{
  models: ChatModelOption[];
  settings: ChatSettings;
  onUpdateSettings: (newSettings: ChatSettings) => void;
}> = ({ models, settings, onUpdateSettings }) => {
  const { token } = useToken();
  const isEmpty = useAuiState(isNewChatView);

  return (
    <ThreadPrimitive.Root
      className="aui-root aui-thread-root flex h-full flex-col justify-between"
      style={{
        ["--thread-max-width" as string]: "48rem",
      }}
    >
      <ThreadPrimitive.Viewport
        turnAnchor="top"
        data-slot="aui_thread-viewport"
        className={`relative flex flex-1 flex-col overflow-y-auto px-4 pt-4 scroll-smooth ${
          isEmpty ? "justify-center" : ""
        }`}
      >
        <AuiIf condition={isNewChatView}>
          <ThreadWelcome />
        </AuiIf>

        <div
          data-slot="aui_message-group"
          className="mb-6 flex flex-col gap-y-6 empty:hidden"
        >
          <ThreadPrimitive.Messages>
            {({ message }) => {
              if (message.composer.isEditing) return <EditComposer />;
              if (message.role === "user") return <UserMessage />;
              return <AssistantMessage />;
            }}
          </ThreadPrimitive.Messages>
        </div>

        <ThreadPrimitive.ViewportFooter
          className="mx-auto flex w-full max-w-(--thread-max-width) flex-col gap-3 overflow-visible pb-4 md:pb-6 sticky bottom-0 mt-auto pt-2 backdrop-blur-sm"
          style={{
            backgroundColor: !isEmpty ? token.colorBgLayout : "transparent",
          }}
        >
          <ThreadScrollToBottom />
          <Composer
            models={models}
            selectedModel={settings.model}
            onSelectModel={(model) => onUpdateSettings({ ...settings, model })}
          />
          <AuiIf condition={isNewChatView}>
            <div className="aui-thread-welcome-suggestions-shell min-h-16">
              <AuiIf condition={(s) => s.composer.isEmpty}>
                <ThreadSuggestions />
              </AuiIf>
            </div>
          </AuiIf>
        </ThreadPrimitive.ViewportFooter>
      </ThreadPrimitive.Viewport>

      <SelectionToolbar />
    </ThreadPrimitive.Root>
  );
};

const ThreadScrollToBottom: FC = () => {
  const { token } = useToken();

  return (
    <ThreadPrimitive.ScrollToBottom asChild>
      <Tooltip title="Scroll to bottom">
        <Button
          type="default"
          shape="circle"
          size="middle"
          icon={<DownOutlined />}
          className="absolute -top-12 self-center shadow-md z-20 flex items-center justify-center hover:scale-105 transition-transform"
          style={{
            backgroundColor: token.colorBgElevated,
            borderColor: token.colorBorderSecondary,
            color: token.colorText,
          }}
        />
      </Tooltip>
    </ThreadPrimitive.ScrollToBottom>
  );
};

const ThreadWelcome: FC = () => {
  const { token } = useToken();

  return (
    <div className="mx-auto mb-6 flex w-full max-w-(--thread-max-width) flex-col items-center px-4 text-center">
      <div
        className="w-12 h-12 mb-3 rounded-2xl flex items-center justify-center text-2xl shadow-xs"
        style={{
          backgroundColor: token.colorPrimaryBg,
          color: token.colorPrimary,
        }}
      >
        <RobotOutlined />
      </div>
      <h1
        className="text-2xl font-bold tracking-tight mb-1"
        style={{ color: token.colorTextHeading }}
      >
        How can I help you today?
      </h1>
      <p
        className="text-xs max-w-md"
        style={{ color: token.colorTextTertiary }}
      >
        Ask anything, generate code, analyze data, brainstorm ideas, or attach
        files.
      </p>
    </div>
  );
};

type SuggestionGroup = {
  label: string;
  icon: ReactNode;
  options: { label: string; prompt: string }[];
};

const ThreadSuggestions: FC = () => {
  const aui = useAui();
  const { token } = useToken();

  const suggestionGroups: SuggestionGroup[] = [
    {
      label: "Code",
      icon: <CodeOutlined style={{ color: token.colorPrimary }} />,
      options: [
        {
          label: "Explain React hooks",
          prompt:
            "Explain React hooks like useState, useEffect, and useMemo with concise practical TypeScript examples.",
        },
        {
          label: "Write debounce function",
          prompt:
            "Write a TypeScript generic debounce function with cancellation support and JSDoc comments.",
        },
        {
          label: "Ant Design Table component",
          prompt:
            "Show me an example of an Ant Design Table in React with pagination, sorting, and tag filters in TypeScript.",
        },
      ],
    },
    {
      label: "Write",
      icon: <EditOutlined style={{ color: token.colorPrimaryActive }} />,
      options: [
        {
          label: "Product release notes",
          prompt:
            "Draft engaging release notes for a major version update of a React AI Chat application.",
        },
        {
          label: "Email to team",
          prompt:
            "Write a clear, professional email announcing our new AI Assistant tool built with Ant Design.",
        },
        {
          label: "GitHub README snippet",
          prompt:
            "Write a beautiful GitHub README intro section with feature badges and quick start guide.",
        },
      ],
    },
    {
      label: "Analyze",
      icon: <BarChartOutlined style={{ color: token.colorSuccess }} />,
      options: [
        {
          label: "React vs Vue vs Svelte",
          prompt:
            "Compare React, Vue 3, and Svelte in a structured Markdown table across performance, ecosystem, and learning curve.",
        },
        {
          label: "Pros & Cons of SSR",
          prompt:
            "What are the core advantages and architectural trade-offs of Server-Side Rendering (SSR) vs SPAs?",
        },
      ],
    },
    {
      label: "Brainstorm",
      icon: <BulbOutlined style={{ color: token.colorWarning }} />,
      options: [
        {
          label: "AI app features",
          prompt:
            "Brainstorm 5 innovative AI features for an interactive developer productivity platform.",
        },
        {
          label: "Naming for dev tools",
          prompt:
            "Brainstorm 10 catchy, modern brand names for a cloud development tool.",
        },
      ],
    },
    {
      label: "Weather",
      icon: <CloudOutlined style={{ color: token.colorInfo }} />,
      options: [
        {
          label: "in Tokyo & Hanoi",
          prompt:
            "What is the typical climate and seasonal weather in Tokyo and Hanoi?",
        },
      ],
    },
  ];

  const [expandedLabel, setExpandedLabel] = useState<string | null>("Code");
  const expandedGroup = suggestionGroups.find(
    (group) => group.label === expandedLabel,
  );

  const sendPrompt = (prompt: string) => {
    if (aui.thread.getState().isRunning) return;
    aui.thread.append({
      content: [{ type: "text", text: prompt }],
    });
  };

  return (
    <div className="flex w-full flex-col gap-2 px-2">
      {/* Category Pills */}
      <div className="w-full overflow-x-auto pb-1 scrollbar-none">
        <div className="mx-auto flex w-max items-center gap-1.5">
          {suggestionGroups.map((group) => (
            <Button
              key={group.label}
              type={group.label === expandedLabel ? "primary" : "default"}
              size="small"
              icon={group.icon}
              className="rounded-full text-xs font-normal flex items-center"
              onClick={() =>
                setExpandedLabel(
                  group.label === expandedLabel ? null : group.label,
                )
              }
            >
              {group.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Suggestion Options */}
      {expandedGroup && (
        <div className="w-full overflow-x-auto pt-1 scrollbar-none animate-fadeIn">
          <div className="mx-auto flex w-max items-center gap-2">
            {expandedGroup.options.map((option) => (
              <Button
                key={option.label}
                type="dashed"
                size="small"
                className="rounded-full text-xs"
                style={{
                  color: token.colorTextSecondary,
                  backgroundColor: token.colorBgContainer,
                  borderColor: token.colorBorderSecondary,
                }}
                onClick={() => sendPrompt(option.prompt)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Composer: FC<{
  models: ChatModelOption[];
  selectedModel: string;
  onSelectModel: (model: string) => void;
}> = ({ models, selectedModel, onSelectModel }) => {
  const { token } = useToken();

  return (
    <ComposerPrimitive.Root className="aui-composer-root relative flex w-full flex-col">
      <div
        className="border flex w-full flex-col gap-1.5 rounded-2xl p-2.5 shadow-sm transition-all"
        style={{
          backgroundColor: token.colorBgContainer,
          borderColor: token.colorBorderSecondary,
        }}
      >
        <ComposerQuotePreview />
        <ComposerAttachments />

        <ComposerPrimitive.Input
          rows={1}
          autoFocus
          placeholder="Ask AI anything or paste code..."
          className="aui-composer-input w-full resize-none bg-transparent px-2.5 py-1 text-sm outline-none max-h-36 min-h-[42px]"
          style={{
            color: token.colorText,
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              const target = e.currentTarget.form?.querySelector(
                'button[aria-label="Send message"]',
              ) as HTMLButtonElement | null;
              target?.click();
            }
          }}
        />

        <ComposerAction
          models={models}
          selectedModel={selectedModel}
          onSelectModel={onSelectModel}
        />
      </div>
    </ComposerPrimitive.Root>
  );
};

const ComposerAction: FC<{
  models: ChatModelOption[];
  selectedModel: string;
  onSelectModel: (model: string) => void;
}> = ({ models, selectedModel, onSelectModel }) => {
  const { token } = useToken();
  const [isListening, setIsListening] = useState(false);
  const aui = useAui();

  const handleToggleVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      antMessage.warning("Voice dictation is not supported by your browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onstart = () => {
        setIsListening(true);
        antMessage.info("Listening... Speak into your microphone");
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          aui.composer.setText(
            (aui.composer.getState().text
              ? aui.composer.getState().text + " "
              : "") + transcript,
          );
        }
      };

      recognition.onerror = (e: any) => {
        console.error("Speech error:", e);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (e) {
      console.error("Voice dictation error:", e);
      setIsListening(false);
    }
  };

  return (
    <div
      className="flex items-center justify-between pt-1 border-t"
      style={{ borderColor: token.colorBorderSecondary }}
    >
      <div className="flex items-center gap-2">
        <ComposerAddAttachment />
        <ModelSelector
          models={models}
          value={selectedModel}
          onChange={onSelectModel}
        />
      </div>

      <div className="flex items-center gap-1.5">
        <Tooltip
          title={isListening ? "Listening... click to stop" : "Voice input"}
        >
          <Button
            type="text"
            shape="circle"
            size="small"
            icon={
              isListening ? (
                <AudioMutedOutlined
                  className="animate-pulse"
                  style={{ color: token.colorError }}
                />
              ) : (
                <AudioOutlined style={{ color: token.colorTextSecondary }} />
              )
            }
            onClick={handleToggleVoice}
            className="flex items-center justify-center"
          />
        </Tooltip>

        <AuiIf condition={(s) => !s.thread.isRunning}>
          <ComposerPrimitive.Send asChild>
            <Tooltip title="Send message">
              <Button
                type="primary"
                shape="circle"
                size="small"
                icon={<ArrowUpOutlined />}
                className="flex items-center justify-center"
                aria-label="Send message"
              />
            </Tooltip>
          </ComposerPrimitive.Send>
        </AuiIf>

        <AuiIf condition={(s) => s.thread.isRunning}>
          <ComposerPrimitive.Cancel asChild>
            <Tooltip title="Stop generating">
              <Button
                type="default"
                danger
                shape="circle"
                size="small"
                icon={<StopOutlined />}
                className="flex items-center justify-center"
                aria-label="Stop generating"
              />
            </Tooltip>
          </ComposerPrimitive.Cancel>
        </AuiIf>
      </div>
    </div>
  );
};

const MessageError: FC = () => {
  const { token } = useToken();
  return (
    <MessagePrimitive.Error>
      <ErrorPrimitive.Root
        className="mt-2 rounded-lg border p-3 text-xs"
        style={{
          backgroundColor: token.colorErrorBg,
          borderColor: token.colorErrorBorder,
          color: token.colorErrorText,
        }}
      >
        <ErrorPrimitive.Message className="line-clamp-3 font-mono" />
      </ErrorPrimitive.Root>
    </MessagePrimitive.Error>
  );
};

const AssistantWorkingIndicator: FC = () => {
  const { token } = useToken();
  const isEmpty = useAuiState((s) => s.message.content.length === 0);
  if (isEmpty) {
    return (
      <span
        className="inline-flex items-center gap-2 align-middle text-xs my-1"
        style={{ color: token.colorTextTertiary }}
      >
        <DotMatrix state="connecting" aria-hidden />
        <span>Gemini is thinking...</span>
      </span>
    );
  }
  return (
    <span
      className="inline-block w-2 h-4 animate-pulse ml-0.5 align-middle"
      style={{ backgroundColor: token.colorPrimary }}
    />
  );
};

const AssistantMessage: FC = () => {
  const { token } = useToken();

  return (
    <MessagePrimitive.Root
      data-slot="aui_assistant-message-root"
      data-role="assistant"
      className="relative mx-auto w-full max-w-(--thread-max-width) group"
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 mt-0.5 border"
          style={{
            backgroundColor: token.colorPrimaryBg,
            borderColor: token.colorPrimaryBorder,
            color: token.colorPrimary,
          }}
        >
          <RobotOutlined />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div
            className="text-xs font-semibold mb-1"
            style={{ color: token.colorTextTertiary }}
          >
            Gemini Assistant
          </div>

          <div
            className="leading-relaxed break-words"
            style={{ color: token.colorText }}
          >
            <MessagePrimitive.GroupedParts
              groupBy={groupPartByType({
                reasoning: ["group-reasoning"],
              } as any)}
            >
              {({ part, children }) => {
                switch (part.type) {
                  case "group-reasoning":
                  case "reasoning":
                    return <Reasoning {...part}>{children}</Reasoning>;
                  case "text":
                    return <MarkdownText />;
                  case "indicator":
                    return <AssistantWorkingIndicator />;
                  default:
                    return null;
                }
              }}
            </MessagePrimitive.GroupedParts>
            <MessageError />
          </div>

          {/* Footer Actions */}
          <div className="mt-2 flex items-center gap-2">
            <BranchPicker />
            <AssistantActionBar />
          </div>
        </div>
      </div>
    </MessagePrimitive.Root>
  );
};

const AssistantActionBar: FC = () => {
  const aui = useAui();
  const { token } = useToken();

  const handleSpeak = () => {
    try {
      const messageText = aui.message
        .getState()
        .content.map((c: any) => c.text)
        .filter(Boolean)
        .join(" ");
      if (!messageText) return;

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(messageText);
        window.speechSynthesis.speak(utterance);
        antMessage.info("Reading response aloud");
      } else {
        antMessage.warning("Text-to-speech not supported in this browser");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportMarkdown = () => {
    try {
      const messageText = aui.message
        .getState()
        .content.map((c: any) => c.text)
        .filter(Boolean)
        .join("\n\n");
      const blob = new Blob([messageText], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `response-${Date.now()}.md`;
      a.click();
      URL.revokeObjectURL(url);
      antMessage.success("Markdown exported!");
    } catch (e) {
      console.error(e);
    }
  };

  const moreMenu: MenuProps = {
    items: [
      {
        key: "speak",
        icon: <SoundOutlined />,
        label: "Read aloud (Text-to-speech)",
        onClick: handleSpeak,
      },
      {
        key: "export",
        icon: <DownloadOutlined />,
        label: "Export as Markdown (.md)",
        onClick: handleExportMarkdown,
      },
    ],
  };

  return (
    <ActionBarPrimitive.Root
      hideWhenRunning
      className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity"
      style={{ color: token.colorTextTertiary }}
    >
      <ActionBarPrimitive.Copy asChild>
        <TooltipIconButton tooltip="Copy response" size="small">
          <AuiIf condition={(s) => s.message.isCopied}>
            <CheckOutlined
              style={{ color: token.colorSuccess, fontSize: 12 }}
            />
          </AuiIf>
          <AuiIf condition={(s) => !s.message.isCopied}>
            <CopyOutlined
              style={{ fontSize: 12, color: token.colorTextSecondary }}
            />
          </AuiIf>
        </TooltipIconButton>
      </ActionBarPrimitive.Copy>

      <ActionBarPrimitive.Reload asChild>
        <TooltipIconButton tooltip="Regenerate" size="small">
          <ReloadOutlined
            style={{ fontSize: 12, color: token.colorTextSecondary }}
          />
        </TooltipIconButton>
      </ActionBarPrimitive.Reload>

      <Dropdown menu={moreMenu} trigger={["click"]} placement="bottomLeft">
        <Button
          type="text"
          shape="circle"
          size="small"
          icon={
            <MoreOutlined
              style={{ fontSize: 12, color: token.colorTextSecondary }}
            />
          }
          className="flex items-center justify-center"
        />
      </Dropdown>

      <MessageTiming durationMs={1200} />
    </ActionBarPrimitive.Root>
  );
};

const UserMessage: FC = () => {
  const { token } = useToken();

  return (
    <MessagePrimitive.Root
      data-slot="aui_user-message-root"
      data-role="user"
      className="relative mx-auto flex w-full max-w-(--thread-max-width) flex-col items-end gap-1.5 group"
    >
      <UserMessageAttachments />

      <div className="flex items-center gap-2 max-w-[85%]">
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <UserActionBar />
        </div>

        <div
          className="rounded-2xl px-4 py-2.5 text-sm shadow-xs break-words text-white"
          style={{
            backgroundColor: token.colorPrimary,
          }}
        >
          <MessagePrimitive.Quote>
            {(quote) => <QuoteBlock {...quote} />}
          </MessagePrimitive.Quote>
          <MessagePrimitive.Parts components={{ Text: DirectiveText }} />
        </div>
      </div>

      <BranchPicker className="mr-2" />
    </MessagePrimitive.Root>
  );
};

const UserActionBar: FC = () => {
  const { token } = useToken();

  return (
    <ActionBarPrimitive.Root hideWhenRunning className="flex items-center">
      <ActionBarPrimitive.Edit asChild>
        <Tooltip title="Edit message">
          <Button
            type="text"
            shape="circle"
            size="small"
            icon={
              <EditOutlined
                style={{ fontSize: 12, color: token.colorTextTertiary }}
              />
            }
            className="flex items-center justify-center"
          />
        </Tooltip>
      </ActionBarPrimitive.Edit>
    </ActionBarPrimitive.Root>
  );
};

const EditComposer: FC = () => {
  const { token } = useToken();

  return (
    <MessagePrimitive.Root className="mx-auto flex w-full max-w-(--thread-max-width) flex-col items-end px-2">
      <ComposerPrimitive.Root
        className="w-full max-w-[85%] flex flex-col rounded-2xl border p-2.5 shadow-sm"
        style={{
          backgroundColor: token.colorBgContainer,
          borderColor: token.colorPrimary,
        }}
      >
        <ComposerPrimitive.Input
          autoFocus
          className="w-full resize-none bg-transparent px-2 py-1 text-sm outline-none min-h-[50px]"
          style={{ color: token.colorText }}
        />
        <div
          className="flex items-center justify-end gap-2 pt-2 border-t"
          style={{ borderColor: token.colorBorderSecondary }}
        >
          <ComposerPrimitive.Cancel asChild>
            <Button size="small" className="rounded-lg text-xs">
              Cancel
            </Button>
          </ComposerPrimitive.Cancel>
          <ComposerPrimitive.Send asChild>
            <Button type="primary" size="small" className="rounded-lg text-xs">
              Update
            </Button>
          </ComposerPrimitive.Send>
        </div>
      </ComposerPrimitive.Root>
    </MessagePrimitive.Root>
  );
};

const BranchPicker: FC<BranchPickerPrimitive.Root.Props> = ({
  className = "",
  ...rest
}) => {
  const { token } = useToken();

  return (
    <BranchPickerPrimitive.Root
      hideWhenSingleBranch
      className={`inline-flex items-center gap-1 text-xs ${className}`}
      style={{ color: token.colorTextTertiary }}
      {...rest}
    >
      <BranchPickerPrimitive.Previous asChild>
        <Button
          type="text"
          shape="circle"
          size="small"
          icon={
            <LeftOutlined
              style={{ fontSize: 10, color: token.colorTextSecondary }}
            />
          }
          className="h-5 w-5 flex items-center justify-center p-0"
        />
      </BranchPickerPrimitive.Previous>
      <span
        className="text-[11px] font-medium select-none"
        style={{ color: token.colorTextTertiary }}
      >
        <BranchPickerPrimitive.Number /> / <BranchPickerPrimitive.Count />
      </span>
      <BranchPickerPrimitive.Next asChild>
        <Button
          type="text"
          shape="circle"
          size="small"
          icon={
            <RightOutlined
              style={{ fontSize: 10, color: token.colorTextSecondary }}
            />
          }
          className="h-5 w-5 flex items-center justify-center p-0"
        />
      </BranchPickerPrimitive.Next>
    </BranchPickerPrimitive.Root>
  );
};

import React, { useState } from "react";
import {
  Button,
  Input,
  Typography,
  Popconfirm,
  Dropdown,
  Tooltip,
  Tag,
  Empty,
  message,
  theme,
} from "antd";
import type { MenuProps } from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  MessageOutlined,
  DeleteOutlined,
  EditOutlined,
  MoreOutlined,
  PushpinOutlined,
  SettingOutlined,
  ClearOutlined,
  RobotOutlined,
} from "@ant-design/icons";
import type { ChatThreadItem, ChatSettings } from "./types";

const { Text } = Typography;
const { useToken } = theme;

interface SidebarProps {
  threads: ChatThreadItem[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onNewThread: () => void;
  onDeleteThread: (id: string) => void;
  onRenameThread: (id: string, newTitle: string) => void;
  onPinThread: (id: string) => void;
  onClearAllThreads: () => void;
  onOpenSettings: () => void;
  settings: ChatSettings;
  collapsed?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  onRenameThread,
  onPinThread,
  onClearAllThreads,
  onOpenSettings,
  settings,
  collapsed = false,
}) => {
  const { token } = useToken();
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  const filteredThreads = threads.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const startRename = (thread: ChatThreadItem) => {
    setEditingId(thread.id);
    setEditingTitle(thread.title);
  };

  const handleSaveRename = (id: string) => {
    if (editingTitle.trim()) {
      onRenameThread(id, editingTitle.trim());
      message.success("Chat title updated");
    }
    setEditingId(null);
  };

  const getItemMenu = (thread: ChatThreadItem): MenuProps => ({
    items: [
      {
        key: "pin",
        icon: <PushpinOutlined />,
        label: thread.pinned ? "Unpin Chat" : "Pin to Top",
        onClick: () => onPinThread(thread.id),
      },
      {
        key: "rename",
        icon: <EditOutlined />,
        label: "Rename",
        onClick: () => startRename(thread),
      },
      {
        type: "divider",
      },
      {
        key: "delete",
        icon: <DeleteOutlined />,
        danger: true,
        label: "Delete Chat",
        onClick: () => onDeleteThread(thread.id),
      },
    ],
  });

  if (collapsed) {
    return (
      <aside
        className="h-full flex flex-col items-center py-3 border-r shrink-0 transition-all duration-300 w-16"
        style={{
          backgroundColor: token.colorBgContainer,
          borderColor: token.colorBorderSecondary,
        }}
      >
        <Tooltip title="New Chat" placement="right">
          <Button
            type="primary"
            shape="circle"
            icon={<PlusOutlined />}
            size="middle"
            onClick={onNewThread}
            className="mb-4 shadow-sm"
          />
        </Tooltip>

        <div className="flex-1 flex flex-col items-center gap-2 overflow-y-auto w-full px-2 scrollbar-none">
          {threads.slice(0, 10).map((t) => {
            const isActive = t.id === activeThreadId;
            return (
              <Tooltip key={t.id} title={t.title} placement="right">
                <Button
                  type={isActive ? "primary" : "text"}
                  shape="circle"
                  icon={t.pinned ? <PushpinOutlined /> : <MessageOutlined />}
                  onClick={() => onSelectThread(t.id)}
                  className="shrink-0"
                />
              </Tooltip>
            );
          })}
        </div>

        <div
          className="mt-auto flex flex-col items-center gap-2 pt-2 border-t w-full"
          style={{ borderColor: token.colorBorderSecondary }}
        >
          <Tooltip title="Settings" placement="right">
            <Button
              type="text"
              shape="circle"
              icon={<SettingOutlined />}
              onClick={onOpenSettings}
            />
          </Tooltip>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className="h-full flex flex-col border-r shrink-0 transition-all duration-300 w-64 md:w-72 select-none"
      style={{
        backgroundColor: token.colorBgContainer,
        borderColor: token.colorBorderSecondary,
      }}
    >
      {/* Brand Header */}
      <div
        className="p-3 border-b flex items-center justify-between"
        style={{ borderColor: token.colorBorderSecondary }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold"
            style={{
              backgroundColor: token.colorPrimaryBg,
              color: token.colorPrimary,
            }}
          >
            <RobotOutlined />
          </div>
          <div>
            <Text
              strong
              className="block text-sm leading-none"
              style={{ color: token.colorTextHeading }}
            >
              AI Assistant
            </Text>
            <span
              className="text-[11px]"
              style={{ color: token.colorTextTertiary }}
            >
              Dark Theme Edition
            </span>
          </div>
        </div>

        <Tooltip title="New Chat">
          <Button
            type="primary"
            size="small"
            icon={<PlusOutlined />}
            onClick={onNewThread}
            className="shadow-xs"
          >
            New
          </Button>
        </Tooltip>
      </div>

      {/* Search Threads */}
      <div className="p-2.5">
        <Input
          prefix={
            <SearchOutlined style={{ color: token.colorTextPlaceholder }} />
          }
          placeholder="Search conversations..."
          size="small"
          allowClear
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="rounded-lg text-xs"
        />
      </div>

      {/* Thread List */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1 scrollbar-none">
        {filteredThreads.length === 0 ? (
          <div className="py-8 text-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span
                  className="text-xs"
                  style={{ color: token.colorTextTertiary }}
                >
                  No conversations found
                </span>
              }
            />
          </div>
        ) : (
          filteredThreads.map((thread) => {
            const isActive = thread.id === activeThreadId;
            const isEditing = editingId === thread.id;

            return (
              <div
                key={thread.id}
                onClick={() => !isEditing && onSelectThread(thread.id)}
                className={`group relative flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all text-xs ${
                  isActive ? "shadow-xs font-medium" : ""
                }`}
                style={{
                  backgroundColor: isActive
                    ? token.colorFillSecondary
                    : "transparent",
                  color: isActive ? token.colorText : token.colorTextSecondary,
                }}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1 pr-1">
                  <span
                    className="shrink-0"
                    style={{
                      color: thread.pinned
                        ? token.colorWarning
                        : isActive
                          ? token.colorPrimary
                          : token.colorTextTertiary,
                    }}
                  >
                    {thread.pinned ? <PushpinOutlined /> : <MessageOutlined />}
                  </span>

                  {isEditing ? (
                    <Input
                      size="small"
                      value={editingTitle}
                      autoFocus
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onPressEnter={() => handleSaveRename(thread.id)}
                      onBlur={() => handleSaveRename(thread.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs h-6 px-1.5"
                    />
                  ) : (
                    <span className="truncate flex-1 select-none">
                      {thread.title}
                    </span>
                  )}
                </div>

                {!isEditing && (
                  <div
                    className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Dropdown
                      menu={getItemMenu(thread)}
                      trigger={["click"]}
                      placement="bottomRight"
                    >
                      <Button
                        type="text"
                        size="small"
                        shape="circle"
                        icon={
                          <MoreOutlined
                            style={{
                              fontSize: 12,
                              color: token.colorTextSecondary,
                            }}
                          />
                        }
                        className="h-6 w-6 flex items-center justify-center p-0"
                      />
                    </Dropdown>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer Controls */}
      <div
        className="p-3 border-t space-y-2"
        style={{
          borderColor: token.colorBorderSecondary,
          backgroundColor: token.colorFillQuaternary,
        }}
      >
        <div className="flex items-center justify-between text-xs px-1">
          <Tag color="blue" className="text-[10px] m-0">
            {settings.model}
          </Tag>
          {threads.length > 0 && (
            <Popconfirm
              title="Clear all chat history?"
              description="This will reset all your conversations."
              onConfirm={onClearAllThreads}
              okText="Clear All"
              cancelText="Cancel"
              okButtonProps={{ danger: true, size: "small" }}
              cancelButtonProps={{ size: "small" }}
            >
              <Button
                type="text"
                danger
                size="small"
                icon={<ClearOutlined />}
                className="text-[11px] h-6 px-1.5 flex items-center"
              >
                Clear
              </Button>
            </Popconfirm>
          )}
        </div>

        <div className="flex items-center justify-between pt-1">
          <Tooltip title="AI Settings">
            <Button
              type="text"
              size="small"
              icon={<SettingOutlined />}
              onClick={onOpenSettings}
              className="text-xs flex items-center gap-1.5"
              style={{ color: token.colorTextSecondary }}
            >
              Settings
            </Button>
          </Tooltip>

          <span
            className="text-[11px] font-mono px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: token.colorFillTertiary,
              color: token.colorTextTertiary,
            }}
          >
            Dark Mode
          </span>
        </div>
      </div>
    </aside>
  );
};

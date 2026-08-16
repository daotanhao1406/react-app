import React, { useRef } from "react";
import { Button, Tooltip, Tag, Image, theme } from "antd";
import {
  PaperClipOutlined,
  CloseCircleFilled,
  FileImageOutlined,
  FileTextOutlined,
} from "@ant-design/icons";

const { useToken } = theme;

export interface AttachmentItem {
  id: string;
  name: string;
  type: string;
  dataUrl: string;
  size: number;
}

interface AttachmentContextType {
  attachments: AttachmentItem[];
  addAttachment: (file: File) => void;
  removeAttachment: (id: string) => void;
  clearAttachments: () => void;
}

const AttachmentContext = React.createContext<AttachmentContextType>({
  attachments: [],
  addAttachment: () => {},
  removeAttachment: () => {},
  clearAttachments: () => {},
});

export const AttachmentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [attachments, setAttachments] = React.useState<AttachmentItem[]>([]);

  const addAttachment = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const newItem: AttachmentItem = {
        id: Math.random().toString(36).substring(2, 9),
        name: file.name,
        type: file.type,
        dataUrl: reader.result as string,
        size: file.size,
      };
      setAttachments((prev) => [...prev, newItem]);
    };
    reader.readAsDataURL(file);
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const clearAttachments = () => {
    setAttachments([]);
  };

  return (
    <AttachmentContext.Provider
      value={{ attachments, addAttachment, removeAttachment, clearAttachments }}
    >
      {children}
    </AttachmentContext.Provider>
  );
};

export const useAttachments = () => React.useContext(AttachmentContext);

export const ComposerAddAttachment: React.FC = () => {
  const { token } = useToken();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addAttachment } = useAttachments();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file) => addAttachment(file));
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.txt,.md,.json,.pdf,.csv"
        className="hidden"
        onChange={handleFileChange}
      />
      <Tooltip title="Attach file or image">
        <Button
          type="text"
          shape="circle"
          size="small"
          icon={
            <PaperClipOutlined style={{ color: token.colorTextSecondary }} />
          }
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center"
        />
      </Tooltip>
    </>
  );
};

export const ComposerAttachments: React.FC = () => {
  const { token } = useToken();
  const { attachments, removeAttachment } = useAttachments();

  if (attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 px-2 pb-1">
      {attachments.map((item) => {
        const isImage = item.type.startsWith("image/");
        return (
          <div
            key={item.id}
            className="group relative flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs"
            style={{
              backgroundColor: token.colorBgContainer,
              borderColor: token.colorBorderSecondary,
            }}
          >
            {isImage ? (
              <FileImageOutlined style={{ color: token.colorPrimary }} />
            ) : (
              <FileTextOutlined style={{ color: token.colorTextTertiary }} />
            )}
            <span
              className="truncate max-w-[120px]"
              style={{ color: token.colorText }}
            >
              {item.name}
            </span>
            <Button
              type="text"
              shape="circle"
              size="small"
              icon={
                <CloseCircleFilled style={{ color: token.colorTextTertiary }} />
              }
              onClick={() => removeAttachment(item.id)}
              className="h-4 w-4 p-0 flex items-center justify-center"
            />
          </div>
        );
      })}
    </div>
  );
};

export const UserMessageAttachments: React.FC<{
  attachments?: AttachmentItem[];
}> = () => {
  const { token } = useToken();
  const { attachments } = useAttachments();
  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-2 justify-end">
      {attachments.map((item) => {
        if (item.type.startsWith("image/")) {
          return (
            <div
              key={item.id}
              className="rounded-lg overflow-hidden border max-w-xs shadow-xs"
              style={{ borderColor: token.colorBorderSecondary }}
            >
              <Image
                src={item.dataUrl}
                alt={item.name}
                className="max-h-48 object-cover rounded-lg"
              />
            </div>
          );
        }
        return (
          <Tag
            key={item.id}
            icon={<FileTextOutlined />}
            color="blue"
            className="text-xs py-0.5 px-2 flex items-center gap-1"
          >
            {item.name}
          </Tag>
        );
      })}
    </div>
  );
};

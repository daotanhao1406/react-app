import React from "react";
import { Typography, theme } from "antd";
import { MessageOutlined } from "@ant-design/icons";

const { Text } = Typography;
const { useToken } = theme;

export interface QuoteBlockProps {
  quote?: string;
  text?: string;
  source?: string;
  messageId?: string;
}

export const QuoteBlock: React.FC<QuoteBlockProps> = ({
  quote,
  text,
  source,
}) => {
  const { token } = useToken();
  const content = quote || text;
  if (!content) return null;

  return (
    <div
      className="mb-2 p-2 rounded text-xs border-l-2"
      style={{
        backgroundColor: token.colorPrimaryBg,
        borderColor: token.colorPrimary,
        color: token.colorText,
      }}
    >
      <div
        className="flex items-center gap-1 text-[11px] font-medium mb-0.5"
        style={{ color: token.colorPrimaryText }}
      >
        <MessageOutlined />
        <span>{source || "Quoted message"}</span>
      </div>
      <Text
        italic
        className="text-xs line-clamp-3"
        style={{ color: token.colorTextSecondary }}
      >
        "{content}"
      </Text>
    </div>
  );
};

export const ComposerQuotePreview: React.FC<{
  quote?: string;
  onRemove?: () => void;
}> = ({ quote }) => {
  const { token } = useToken();
  if (!quote) return null;
  return (
    <div
      className="mx-2 mb-2 p-2 rounded border text-xs"
      style={{
        backgroundColor: token.colorFillSecondary,
        borderColor: token.colorBorderSecondary,
      }}
    >
      <Text
        italic
        className="line-clamp-2"
        style={{ color: token.colorTextSecondary }}
      >
        "{quote}"
      </Text>
    </div>
  );
};

export const SelectionToolbar: React.FC = () => {
  return null;
};

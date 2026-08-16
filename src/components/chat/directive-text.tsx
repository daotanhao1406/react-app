import React from "react";
import { Tag, theme } from "antd";
import { ToolOutlined } from "@ant-design/icons";
import { useMessagePartText } from "@assistant-ui/react";

const { useToken } = theme;

export const DirectiveText: React.FC = () => {
  const { text } = useMessagePartText();
  return <span>{text}</span>;
};

export const DirectiveChip: React.FC<{
  directiveId?: string;
  directiveType?: string;
  label: string;
}> = ({ directiveType, label }) => {
  const { token } = useToken();
  const showWrench = directiveType !== "command";

  return (
    <Tag
      color="blue"
      icon={
        showWrench ? (
          <ToolOutlined style={{ color: token.colorPrimary }} />
        ) : undefined
      }
      className="inline-flex items-center gap-1 text-xs px-2 py-0.5 my-0.5 rounded-full font-medium"
    >
      {label}
    </Tag>
  );
};

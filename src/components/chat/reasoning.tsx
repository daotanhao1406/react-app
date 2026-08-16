import React, { useState } from "react";
import { Collapse, theme } from "antd";
import { BulbOutlined, LoadingOutlined } from "@ant-design/icons";

const { useToken } = theme;

export interface ReasoningProps {
  text?: string;
  isStreaming?: boolean;
  children?: React.ReactNode;
}

export const Reasoning: React.FC<ReasoningProps> = ({
  text,
  isStreaming,
  children,
}) => {
  const { token } = useToken();
  const [activeKey, setActiveKey] = useState<string | string[]>(
    isStreaming ? ["1"] : [],
  );

  const header = (
    <div
      className="flex items-center gap-2 text-xs font-medium"
      style={{ color: token.colorWarning }}
    >
      {isStreaming ? (
        <LoadingOutlined
          className="animate-spin"
          style={{ color: token.colorWarning }}
        />
      ) : (
        <BulbOutlined style={{ color: token.colorWarning }} />
      )}
      <span>{isStreaming ? "Thinking & Reasoning..." : "Thought Process"}</span>
    </div>
  );

  return (
    <div className="my-2.5">
      <Collapse
        activeKey={activeKey}
        onChange={(keys) => setActiveKey(keys)}
        size="small"
        ghost
        className="rounded-lg overflow-hidden border"
        style={{
          backgroundColor: token.colorWarningBg,
          borderColor: token.colorWarningBorder,
        }}
        items={[
          {
            key: "1",
            label: header,
            children: (
              <div
                className="text-xs leading-relaxed font-mono p-2.5 rounded border whitespace-pre-wrap"
                style={{
                  backgroundColor: token.colorBgContainer,
                  borderColor: token.colorWarningBorder,
                  color: token.colorTextSecondary,
                }}
              >
                {text ||
                  children ||
                  "Analyzing context, evaluating parameters, and formulating detailed step-by-step logic..."}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

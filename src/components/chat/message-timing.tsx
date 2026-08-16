import React from "react";
import { ClockCircleOutlined } from "@ant-design/icons";
import { Tooltip, theme } from "antd";

const { useToken } = theme;

export const MessageTiming: React.FC<{ durationMs?: number }> = ({
  durationMs,
}) => {
  const { token } = useToken();
  if (!durationMs || durationMs <= 0) return null;

  const seconds = (durationMs / 1000).toFixed(1);

  return (
    <Tooltip title={`Generated in ${seconds}s`}>
      <span
        className="inline-flex items-center gap-1 text-[11px] font-mono select-none px-1.5 py-0.5 rounded"
        style={{
          backgroundColor: token.colorFillSecondary,
          color: token.colorTextTertiary,
        }}
      >
        <ClockCircleOutlined className="text-[10px]" />
        <span>{seconds}s</span>
      </span>
    </Tooltip>
  );
};

import React from "react";
import { theme } from "antd";

const { useToken } = theme;

export const DotMatrix: React.FC<{
  state?: string;
  "aria-hidden"?: boolean;
}> = () => {
  const { token } = useToken();
  return (
    <span className="inline-flex items-center gap-1">
      <span
        className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.3s]"
        style={{ backgroundColor: token.colorPrimary }}
      />
      <span
        className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.15s]"
        style={{ backgroundColor: token.colorPrimary }}
      />
      <span
        className="w-1.5 h-1.5 rounded-full animate-bounce"
        style={{ backgroundColor: token.colorPrimary }}
      />
    </span>
  );
};

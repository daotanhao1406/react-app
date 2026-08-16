import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button, Tooltip, message, theme } from "antd";
import { CopyOutlined, CheckOutlined } from "@ant-design/icons";
import { useMessagePartText } from "@assistant-ui/react";

const { useToken } = theme;

interface CodeBlockProps {
  language?: string;
  value: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, value }) => {
  const { token } = useToken();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      message.success("Code copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      message.error("Failed to copy code");
    }
  };

  return (
    <div
      className="relative my-3 rounded-lg overflow-hidden border text-xs"
      style={{
        backgroundColor: token.colorBgContainer,
        borderColor: token.colorBorderSecondary,
        color: token.colorText,
      }}
    >
      <div
        className="flex items-center justify-between px-3 py-1.5 border-b font-mono text-[11px]"
        style={{
          backgroundColor: token.colorFillAlter,
          borderColor: token.colorBorderSecondary,
          color: token.colorTextSecondary,
        }}
      >
        <span className="uppercase tracking-wider font-semibold">
          {language || "text"}
        </span>
        <Tooltip title={copied ? "Copied!" : "Copy code"}>
          <Button
            type="text"
            size="small"
            icon={
              copied ? (
                <CheckOutlined style={{ color: token.colorSuccess }} />
              ) : (
                <CopyOutlined style={{ color: token.colorTextSecondary }} />
              )
            }
            onClick={handleCopy}
            className="text-xs"
            style={{ color: token.colorTextSecondary }}
          >
            {copied ? "Copied" : "Copy"}
          </Button>
        </Tooltip>
      </div>
      <div className="p-3 overflow-x-auto font-mono text-[13px] leading-relaxed">
        <pre className="m-0">
          <code>{value}</code>
        </pre>
      </div>
    </div>
  );
};

export const MarkdownText: React.FC = () => {
  const { text } = useMessagePartText();
  const { token } = useToken();

  return (
    <div
      className="max-w-none text-sm leading-relaxed overflow-hidden break-words"
      style={{ color: token.colorText }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const codeContent = String(children).replace(/\n$/, "");
            const isInline = !match && !codeContent.includes("\n");

            if (isInline) {
              return (
                <code
                  className="px-1.5 py-0.5 rounded font-mono text-[12px]"
                  style={{
                    backgroundColor: token.colorFillSecondary,
                    color: token.colorPrimaryHover,
                  }}
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <CodeBlock language={match ? match[1] : ""} value={codeContent} />
            );
          },
          p({ children }) {
            return <p className="mb-2.5 last:mb-0">{children}</p>;
          },
          ul({ children }) {
            return (
              <ul className="list-disc pl-5 mb-2.5 space-y-1">{children}</ul>
            );
          },
          ol({ children }) {
            return (
              <ol className="list-decimal pl-5 mb-2.5 space-y-1">{children}</ol>
            );
          },
          li({ children }) {
            return <li className="mb-0.5">{children}</li>;
          },
          h1({ children }) {
            return (
              <h1
                className="text-xl font-bold mt-4 mb-2"
                style={{ color: token.colorTextHeading }}
              >
                {children}
              </h1>
            );
          },
          h2({ children }) {
            return (
              <h2
                className="text-lg font-bold mt-3 mb-2"
                style={{ color: token.colorTextHeading }}
              >
                {children}
              </h2>
            );
          },
          h3({ children }) {
            return (
              <h3
                className="text-base font-semibold mt-2.5 mb-1.5"
                style={{ color: token.colorTextHeading }}
              >
                {children}
              </h3>
            );
          },
          table({ children }) {
            return (
              <div
                className="my-3 overflow-x-auto border rounded-lg"
                style={{ borderColor: token.colorBorderSecondary }}
              >
                <table className="w-full border-collapse text-left text-xs">
                  {children}
                </table>
              </div>
            );
          },
          thead({ children }) {
            return (
              <thead
                className="border-b"
                style={{
                  backgroundColor: token.colorFillAlter,
                  borderColor: token.colorBorderSecondary,
                }}
              >
                {children}
              </thead>
            );
          },
          th({ children }) {
            return (
              <th
                className="p-2.5 font-semibold"
                style={{ color: token.colorTextHeading }}
              >
                {children}
              </th>
            );
          },
          td({ children }) {
            return (
              <td
                className="p-2.5 border-t"
                style={{ borderColor: token.colorBorderSecondary }}
              >
                {children}
              </td>
            );
          },
          blockquote({ children }) {
            return (
              <blockquote
                className="my-2.5 pl-3 border-l-3 italic text-xs py-1"
                style={{
                  borderColor: token.colorPrimary,
                  backgroundColor: token.colorFillAlter,
                  color: token.colorTextSecondary,
                }}
              >
                {children}
              </blockquote>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
};

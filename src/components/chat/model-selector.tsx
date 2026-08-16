import React from "react";
import { Select, Tag, Typography, theme } from "antd";
import {
  ThunderboltOutlined,
  RocketOutlined,
  ExperimentOutlined,
} from "@ant-design/icons";
import type { ChatModelOption } from "./types";

const { Text } = Typography;
const { useToken } = theme;

interface ModelSelectorProps {
  models: ChatModelOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  models,
  value,
  onChange,
  className = "",
}) => {
  const { token } = useToken();

  const getModelIcon = (id: string) => {
    if (id.includes("pro"))
      return <ExperimentOutlined style={{ color: token.colorPrimaryActive }} />;
    if (id.includes("lite"))
      return <RocketOutlined style={{ color: token.colorSuccess }} />;
    return <ThunderboltOutlined style={{ color: token.colorPrimary }} />;
  };

  const options = models.map((m) => ({
    value: m.id,
    label: (
      <div className="flex items-center justify-between gap-2 py-0.5">
        <div className="flex items-center gap-1.5 min-w-0">
          {getModelIcon(m.id)}
          <Text strong className="text-xs truncate">
            {m.name}
          </Text>
        </div>
        <Tag color="blue" className="text-[10px] mr-0 px-1 py-0 leading-tight">
          {m.badge}
        </Tag>
      </div>
    ),
  }));

  return (
    <div className={`inline-flex items-center ${className}`}>
      <Select
        value={value}
        onChange={onChange}
        options={options}
        size="small"
        variant="filled"
        className="w-44 text-xs font-medium"
        popupMatchSelectWidth={260}
      />
    </div>
  );
};

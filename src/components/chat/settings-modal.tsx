import React from "react";
import {
  Modal,
  Form,
  Select,
  Input,
  Slider,
  Switch,
  Typography,
  Divider,
  Tag,
  Space,
  theme,
} from "antd";
import {
  SettingOutlined,
  ThunderboltOutlined,
  GlobalOutlined,
  ExperimentOutlined,
  BulbOutlined,
  DesktopOutlined,
} from "@ant-design/icons";
import type { ChatSettings, ChatModelOption } from "./types";

const { Text, Paragraph } = Typography;
const { TextArea } = Input;
const { useToken } = theme;

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: ChatSettings;
  onSave: (newSettings: ChatSettings) => void;
  models: ChatModelOption[];
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  settings,
  onSave,
  models,
}) => {
  const { token } = useToken();
  const [form] = Form.useForm<ChatSettings>();

  React.useEffect(() => {
    if (open) {
      form.setFieldsValue(settings);
    }
  }, [open, settings, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onSave({
        ...settings,
        ...values,
      });
      onClose();
    } catch (e) {
      console.error("Form validation failed:", e);
    }
  };

  const modelOptions = models.map((m) => ({
    value: m.id,
    label: (
      <div className="flex items-center justify-between">
        <span>{m.name}</span>
        <Tag color="blue" className="text-[10px] m-0">
          {m.badge}
        </Tag>
      </div>
    ),
  }));

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 text-base">
          <SettingOutlined style={{ color: token.colorPrimary }} />
          <span>AI Assistant Settings</span>
        </div>
      }
      open={open}
      onOk={handleOk}
      onCancel={onClose}
      okText="Save Changes"
      cancelText="Cancel"
      width={540}
      centered
      destroyOnClose
    >
      <Paragraph
        style={{
          color: token.colorTextSecondary,
          fontSize: token.fontSizeSM,
          marginBottom: token.marginMD,
        }}
      >
        Tùy chỉnh mô hình AI, chỉ dẫn hệ thống (System Prompt) và cấu hình hội
        thoại.
      </Paragraph>

      <Form
        form={form}
        layout="vertical"
        initialValues={settings}
        size="middle"
      >
        <Form.Item
          name="model"
          label={
            <Space size={4}>
              <ThunderboltOutlined style={{ color: token.colorPrimary }} />
              <Text strong style={{ fontSize: token.fontSizeSM }}>
                AI Model Persona
              </Text>
            </Space>
          }
          rules={[{ required: true, message: "Please select a model" }]}
        >
          <Select options={modelOptions} placeholder="Select AI model" />
        </Form.Item>

        <Form.Item
          name="systemInstruction"
          label={
            <Space size={4}>
              <BulbOutlined style={{ color: token.colorWarning }} />
              <Text strong style={{ fontSize: token.fontSizeSM }}>
                System Prompt / Instructions
              </Text>
            </Space>
          }
          tooltip="Định nghĩa phong cách và quy tắc phản hồi cho trợ lý ảo"
        >
          <TextArea
            rows={4}
            placeholder="e.g. Bạn là một chuyên gia lập trình React & TypeScript..."
            style={{ fontSize: token.fontSizeSM }}
          />
        </Form.Item>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Form.Item
            name="temperature"
            label={
              <Space size={4}>
                <ExperimentOutlined
                  style={{ color: token.colorPrimaryActive }}
                />
                <Text strong style={{ fontSize: token.fontSizeSM }}>
                  Temperature (Độ sáng tạo)
                </Text>
              </Space>
            }
            tooltip="0 = chính xác, 1 = sáng tạo & đa dạng"
          >
            <Slider
              min={0}
              max={1}
              step={0.05}
              marks={{ 0: "Precise", 0.7: "Balanced", 1: "Creative" }}
            />
          </Form.Item>

          <Form.Item
            name="enableSearch"
            valuePropName="checked"
            label={
              <Space size={4}>
                <GlobalOutlined style={{ color: token.colorSuccess }} />
                <Text strong style={{ fontSize: token.fontSizeSM }}>
                  Web Search Simulation
                </Text>
              </Space>
            }
          >
            <div className="flex items-center justify-between pt-1">
              <span
                style={{
                  fontSize: token.fontSizeSM,
                  color: token.colorTextSecondary,
                }}
              >
                Giả lập tìm kiếm dữ liệu
              </span>
              <Switch />
            </div>
          </Form.Item>
        </div>

        <Divider style={{ margin: `${token.marginXS}px 0` }} />

        <div
          className="p-3 rounded-lg border text-xs flex items-center justify-between"
          style={{
            backgroundColor: token.colorFillAlter,
            borderColor: token.colorBorderSecondary,
          }}
        >
          <div className="flex items-center gap-2">
            <DesktopOutlined style={{ color: token.colorPrimary }} />
            <span
              style={{
                color: token.colorTextSecondary,
                fontWeight: token.fontWeightStrong,
              }}
            >
              Chế độ hoạt động
            </span>
          </div>
          <Tag color="blue" className="m-0 text-[11px]">
            Dark Theme (Ant Design Tokens)
          </Tag>
        </div>
      </Form>
    </Modal>
  );
};

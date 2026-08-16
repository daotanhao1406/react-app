export interface MockResponseTemplate {
  keywords: string[];
  reply: string;
}

export const MOCK_RESPONSES: MockResponseTemplate[] = [
  {
    keywords: ["xin chào", "chào", "hello", "hi", "hey"],
    reply: `👋 **Xin chào bạn!** Tôi là trợ lý ảo AI được xây dựng bằng React, Ant Design và thư viện \`@assistant-ui/react\`.

Tôi có thể hỗ trợ bạn trong nhiều tác vụ như:
- 💻 **Lập trình**: Viết code, giải thích thuật toán, debug TypeScript / React.
- 📝 **Soạn thảo & Dịch thuật**: Viết email, tóm tắt bài viết, chuyển đổi ngôn ngữ.
- 📊 **Phân tích dữ liệu**: So sánh công nghệ, tổng hợp bảng số liệu.
- 💡 **Ý tưởng sáng tạo**: Đặt tên dự án, lên kế hoạch tính năng mới.

Bạn muốn tôi giúp gì hôm nay?`,
  },
  {
    keywords: ["react", "hook", "usestate", "useeffect", "usememo"],
    reply: `### 🚀 Hướng dẫn về React Hooks cơ bản

Dưới đây là ví dụ sử dụng các Hooks phổ biến trong **React & TypeScript**:

\`\`\`tsx
import React, { useState, useEffect, useMemo } from 'react';
import { Button, Card, Typography, Space } from 'antd';
import { PlusOutlined, RedoOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export const CounterComponent: React.FC = () => {
  const [count, setCount] = useState<number>(0);
  const [multiplier, setMultiplier] = useState<number>(2);

  // useMemo để ghi nhớ giá trị tính toán tốn kém
  const calculatedValue = useMemo(() => {
    return count * multiplier;
  }, [count, multiplier]);

  // useEffect lắng nghe sự thay đổi của count
  useEffect(() => {
    console.log(\`Count đã cập nhật thành: \${count}\`);
  }, [count]);

  return (
    <Card title="React Hook Demo with Ant Design" className="max-w-md shadow-sm">
      <Space orientation="vertical" size="middle" className="w-full">
        <div>
          <Text type="secondary">Current Count: </Text>
          <Text strong className="text-blue-600 text-lg">{count}</Text>
        </div>
        <div>
          <Text type="secondary">Multiplier (\${multiplier}x): </Text>
          <Text strong className="text-emerald-600 text-lg">{calculatedValue}</Text>
        </div>
        <Space>
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={() => setCount(c => c + 1)}
          >
            Tăng số đếm
          </Button>
          <Button 
            icon={<RedoOutlined />} 
            onClick={() => setCount(0)}
          >
            Reset
          </Button>
        </Space>
      </Space>
    </Card>
  );
};
\`\`\`

> 💡 **Mẹo:** Luôn khai báo dependencies đầy đủ trong mảng của \`useEffect\` và \`useMemo\` để tránh hiện tượng stale state!`,
  },
  {
    keywords: ["antd", "ant design", "component", "ui", "table", "button"],
    reply: `### 🎨 Ant Design (AntD) Components

Ant Design là thư viện UI phong phú dành cho React doanh nghiệp. Dưới đây là bảng tóm tắt một số component cốt lõi:

| Component | Mục đích sử dụng | Icon đại diện |
| :--- | :--- | :--- |
| **Button / Dropdown** | Nút bấm thao tác, menu mở rộng | \`Button\`, \`Dropdown\` |
| **Table / List** | Hiển thị bảng dữ liệu có sắp xếp & phân trang | \`Table\`, \`Pagination\` |
| **Modal / Drawer** | Hộp thoại thông báo hoặc cửa sổ trượt | \`Modal\`, \`Drawer\` |
| **Form / Input / Select** | Thu thập dữ liệu người dùng | \`Form\`, \`Input\`, \`Select\` |
| **Typography / Tag** | Định dạng chữ, nhãn trạng thái | \`Typography\`, \`Tag\` |

\`\`\`tsx
import { message, Button, Space } from 'antd';
import { SmileOutlined } from '@ant-design/icons';

export const ActionDemo = () => {
  const showSuccess = () => {
    message.success('Thao tác thành công trên giao diện Ant Design!');
  };

  return (
    <Space orientation="horizontal">
      <Button type="primary" icon={<SmileOutlined />} onClick={showSuccess}>
        Click thử AntD Message
      </Button>
    </Space>
  );
};
\`\`\`
`,
  },
  {
    keywords: ["so sánh", "compare", "vue", "svelte", "ssr"],
    reply: `### 📊 So sánh chi tiết: React vs Vue vs Svelte

| Tiêu chí | React | Vue 3 | Svelte |
| :--- | :--- | :--- | :--- |
| **Cơ chế Reactivity** | Virtual DOM + Hooks | Proxy-based Reactive | Compiler-based (No Virtual DOM) |
| **Kích thước Bundle** | ~40KB (React + DOM) | ~33KB | ~2KB (Rất nhỏ) |
| **Ecosystem** | Cực lớn (AntD, MUI, Next.js) | Lớn (Element Plus, Nuxt) | Đang phát triển nhanh |
| **Cú pháp** | JSX / TSX | Single File Components (.vue) | Single File Components (.svelte) |
| **Ứng dụng doanh nghiệp**| ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |

**Kết luận:**
- **React** thích hợp nhất cho các hệ thống lớn đòi hỏi tính linh hoạt và hệ sinh thái thư viện phong phú.
- **Vue** mang lại sự cân bằng tuyệt vời và dễ tiếp cận.
- **Svelte** tối ưu tuyệt đối về kích thước file và hiệu năng runtime.`,
  },
  {
    keywords: ["code", "debounce", "typescript", "function"],
    reply: `### ⚡ Hàm Debounce trong TypeScript với hỗ trợ Cancel

\`\`\`typescript
/**
 * Tạo một hàm debounce thực thi sau khoảng thời gian wait ms.
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) & { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const debounced = function (this: any, ...args: Parameters<T>) {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      func.apply(this, args);
      timeoutId = null;
    }, wait);
  };

  debounced.cancel = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return debounced;
}

// Ứng dụng thực tế: Search input
const handleSearch = debounce((query: string) => {
  console.log('Đang tìm kiếm:', query);
}, 300);
\`\`\`
`,
  },
];

export const DEFAULT_MOCK_REPLY = `Cảm ơn câu hỏi của bạn! Dưới đây là phản hồi được giả lập trực tiếp tại frontend:

1. **Giao diện tương thích**: Hoàn toàn tích hợp với \`@assistant-ui/react\` và Ant Design.
2. **Hỗ trợ định dạng đầy đủ**:
   - Khối lệnh Code có Syntax Highlight & nút Copy.
   - Bảng biểu Markdown, danh sách có thứ tự và trích dẫn Blockquote.
   - Hiệu ứng Streaming mượt mà từng từ một.

\`\`\`typescript
// Trả về dữ liệu mock phản hồi trực tiếp
const response = {
  status: "success",
  timestamp: new Date().toISOString(),
  poweredBy: "@assistant-ui/react + Ant Design",
};
console.log("Mock Response:", response);
\`\`\`

Bạn có thể tiếp tục đặt các câu hỏi về React, Ant Design, TypeScript hoặc viết code mẫu!`;

/**
 * Tìm câu trả lời phù hợp nhất dựa trên từ khóa câu hỏi người dùng
 */
export function getMockAnswer(userPrompt: string): string {
  const normalized = userPrompt.toLowerCase().trim();
  for (const item of MOCK_RESPONSES) {
    if (item.keywords.some((kw) => normalized.includes(kw))) {
      return item.reply;
    }
  }
  return DEFAULT_MOCK_REPLY;
}

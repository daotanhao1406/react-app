import { lazy, Suspense } from "react";
import { DrawingProvider } from "./store/drawingStore";

const LeafletMap = lazy(() => import("./components/map/LeafletMap"));

export default function App() {
  return (
    <DrawingProvider>
      <div
        style={{
          width: "100vw",
          height: "100vh",
          overflow: "hidden",
          background: "#111114",
        }}
      >
        {/* Hãy đóng vai một Chuyên gia Frontend Architecture. Tôi muốn bạn viết code cho một trang "Visual Template Builder" bằng React, TypeScript, và Ant Design (Antd). 

Mục đích: Cho phép người dùng thiết kế giao diện hiển thị (Template) cho từng phần tử (Item) trong một danh sách dữ liệu (Data Collection - ví dụ danh sách User có avatar, name, age). Giao diện và trải nghiệm kéo thả, tùy chỉnh style phải mô phỏng giống Figma.

Yêu cầu cụ thể về cấu trúc trang (Gồm 3 Panel chính nằm ngang):

1. Panel bên trái (Component Palette):
- Chứa danh sách phong phú các component chính thức từ thư viện Ant Design để người dùng kéo thả, bao gồm nhưng không giới hạn ở: Typography (Text/Title), Avatar, Card, Tag, Divider, Image, Badge, Button.

2. Panel ở giữa (Figma-like Canvas):
- Một khu vực Canvas có background grid (caro) mô phỏng Figma.
- Khi người dùng kéo thả một component từ panel trái vào đây, canvas sẽ render chính xác component nguyên bản đó của Ant Design (ví dụ thả thẻ Tag thì hiển thị `<Tag>Text</Tag>`, thả Divider thì hiển thị `<Divider />`).
- Sử dụng thư viện `react-moveable` và `react-selecto` (hoặc giải pháp kéo thả tọa độ x,y tương đương bằng CSS Absolute positioning) để đạt được các tính năng giống Figma: Click chọn component, kéo chuột tạo vùng chọn (drag-to-select) nhiều component cùng lúc, thay đổi kích thước (Resize), di chuyển vị trí (X, Y), hiển thị khung viền bounding box bao quanh component đang được chọn.
- Nhấn phím Delete để xóa component đang chọn.

3. Panel bên phải (Property Inspector - Giống ảnh đính kèm image_16cfbc.png):
- Hiển thị cấu hình của component Antd đang được chọn (Active).
- Gồm 2 phần cấu hình chính:
  a. Data Mapping & Antd Props: 
     - Một Antd Select chứa danh sách các keys của collection hiện tại (Ví dụ: "name", "age", "email") để chọn trường dữ liệu hiển thị cho component (ví dụ: Text hiển thị `name`, Avatar lấy link ảnh từ trường `avatarUrl`).
     - Cho phép tùy chỉnh các thuộc tính (Props) đặc trưng của chính component Antd đó. Ví dụ: Nếu chọn `<Tag>`, panel phải sẽ cho chọn prop `color` (success, processing, error) hoặc `bordered` (true/false). Nếu chọn `<Avatar>`, cho chọn prop `shape` (circle/square) hoặc `size`.
  b. Style Inspector (Giống UI Figma): Dùng các Form Control của Antd sắp xếp gọn gàng để chỉnh sửa các thuộc tính CSS cơ bản của wrapper component:
     - Alignment & Position: các ô input nhập X, Y, W, H, Rotation.
     - Typography (Áp dụng khi chọn component Text/Title): Chọn Font weight, Font size (ví dụ: 20), Line height (ví dụ: 20), Letter spacing (ví dụ: -0.5%), Text Alignment.
     - Appearance: Opacity (%), Corner radius (bo góc).
     - Fill: Ô chọn màu sắc Hex mã màu (Ví dụ: #FFFFFF) kèm độ đậm nhạt (100%).

Quản lý State (Quan trọng):
- Không dùng bất kỳ thư viện quản lý state bên thứ ba nào (nhu Zustand, Redux).
- Sử dụng React Context API (`TemplateBuilderContext` và `TemplateBuilderProvider`) để quản lý toàn bộ trạng thái của builder: danh sách các node component trên canvas (mỗi node lưu loại component Antd, tọa độ x/y, kích thước w/h, các props của Antd và field data mapping), ID component đang active, và các hàm xử lý cập nhật. Để tránh lag khi kéo thả, hãy tối ưu chỉ cập nhật state lên Context khi kết thúc hành động kéo thả/sửa đổi (onDragEnd, onResizeEnd).

Hãy viết mã nguồn hoàn chỉnh, chia nhỏ thành các component sạch sẽ (`TemplateContext.tsx`, `LeftPanel.tsx`, `CanvasArea.tsx`, `RightPanel.tsx`), định nghĩa Type đầy đủ bằng TypeScript và sử dụng hệ thống style của Ant Design kết hợp Tailwind CSS để UI trông hiện đại, mượt mà chuẩn Figma. */}
        <Suspense
          fallback={
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#111114",
                color: "rgba(255,255,255,0.4)",
                fontSize: 14,
              }}
            >
              Loading map…
            </div>
          }
        >
          <LeafletMap />
        </Suspense>
      </div>
    </DrawingProvider>
  );
}

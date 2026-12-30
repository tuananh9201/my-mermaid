# Diagram Studio — Editorial Mermaid Renderer

Ứng dụng web chạy cục bộ giúp dán mã **Mermaid** hoặc **ASCII Wireframe** và hiển thị biểu đồ theo phong cách tối giản Editorial (lấy cảm hứng từ [`cathrynlavery/diagram-design`](https://github.com/cathrynlavery/diagram-design)), hỗ trợ copy ảnh PNG độ phân giải cao chỉ với 1 bấm để dán thẳng vào **Microsoft Word** hoặc **Google Sheets**.

---

## 1. Yêu cầu hệ thống

- [Node.js](https://nodejs.org/) phiên bản 18 trở lên (khuyến nghị Node 20/22).
- Trình duyệt Chrome hoặc Microsoft Edge (để dùng tính năng **Copy Image** vào clipboard).

---

## 2. Cách chạy app cho những lần sau

Mở **PowerShell** hoặc **Terminal** tại thư mục `e:\Memaid` và chạy:

```powershell
cd e:\Memaid
npm run dev
```

Sau khi chạy xong, mở trình duyệt và truy cập:

> **http://localhost:5173/**

*(Nếu bạn mới chuyển sang máy khác hoặc xoá thư mục `node_modules`, chạy `npm install` một lần trước khi chạy `npm run dev`.)*

### Các lệnh khác

- **Build bản production:**
  ```powershell
  npm run build
  ```
- **Xem trước bản production sau khi build:**
  ```powershell
  npm run preview
  ```

---

## 3. Hướng dẫn sử dụng

1. **Chọn chế độ vẽ** trên thanh công cụ:
   - **Mermaid:** Dán cú pháp Mermaid (`flowchart`, `sequenceDiagram`, `erDiagram`, `quadrantChart`, `gitGraph`, v.v.).
   - **ASCII Wireframe:** Dán khung giao diện dạng text ASCII (`+---+`, `|...|`, `[_____]` ô nhập liệu, `[ BUTTON ]` nút bấm, `[ ]`/`[x]` checkbox, `( )`/`(o)` radio, `[ LOGO: ... ]` badge) để chuyển thành ảnh wireframe vector sắc nét.
2. **Đặt tiêu đề (tuỳ chọn):** Nhập vào ô **Diagram Title** — tiêu đề sẽ hiển thị phía trên biểu đồ và đi kèm khi copy/xuất ảnh.
3. **Tuỳ chỉnh giao diện & chất lượng ảnh trên thanh công cụ:**
   - **Theme:** `Editorial` (mặc định), `Blueprint`, `Graphite (Dark)`, `Mono Print`, `Classic Mermaid`.
   - **Độ phân giải:** `2x` hoặc `3x` (ảnh sắc nét khi dán vào tài liệu).
   - **Màu nền:** `Solid` (khuyến nghị cho Word & Google Sheets) hoặc `Transparent`.
4. **Copy ảnh dán vào Word / Google Sheets:**
   - Bấm nút **Copy Image** (hoặc nhấn phím tắt **`Ctrl + Shift + C`**).
   - Mở **Microsoft Word** hoặc **Google Sheets** và nhấn **`Ctrl + V`** để dán trực tiếp.
   - Ngoài ra có thể bấm **PNG** hoặc **SVG** để tải file về máy.

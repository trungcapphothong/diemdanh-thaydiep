# Điểm danh & Quản lý Điện thoại — Thầy Điệp (`diemdanh-thaydiep`)

> **Mục tiêu triển khai:** `https://diemdanh-thaydiep.vercel.app`  
> **Hệ sinh thái Thầy Điệp:** [thaydiep.pro](https://thaydiep.pro) · [montinhoc.vercel.app](https://montinhoc.vercel.app)  
> **Đơn vị:** Trung tâm GDNN–GDTX Thủ Đức  
> **Công nghệ:** Next.js (App Router) · TypeScript · Tailwind CSS · `lucide-react` · SheetJS (`xlsx`)

---

## 1. Tính năng nổi bật

- **Nhận diện thương hiệu riêng (`diemdanh-thaydiep`):**
  - Header **Điểm danh & Quản lý Điện thoại — Thầy Điệp** tích hợp liên kết nhanh về `thaydiep.pro` và `montinhoc.vercel.app`.
  - Footer chuẩn nhận diện: `© Hệ sinh thái Thầy Điệp — TT GDNN-GDTX Thủ Đức`.
  - Metadata SEO & OpenGraph đầy đủ cho `https://diemdanh-thaydiep.vercel.app`.
- **Quản lý 6 lớp học & Dữ liệu mẫu sẵn sàng:**
  - Khởi tạo sẵn 6 lớp trong `lib/mockData.ts`: `10A5` (đủ **50 học sinh**, ô `01` → `50`), `10A3`, `11A4`, `12A2`, `12T2`, `12T3`.
  - Bộ lọc **Lớp học** và **Ngày điểm danh** (mặc định là ngày hiện tại).
  - Nút **Nhập CSV / Excel** (`.csv`, `.xlsx`, `.xls` theo chuẩn 3 cột `MaHS`, `HoTen`, `SoTu`, kèm nút tải file mẫu) và nút **Khôi phục mẫu**.
- **Điểm danh nhanh bằng QR / Barcode cầm tay:**
  - Ô quét mã tự động focus (nhấn `/` để quay về ô quét nhanh), hỗ trợ máy quét cầm tay: quét mã (`10A5-012`, số tủ `12`, hoặc chuỗi QR `LOP|STT|MA_HS|HO_TEN`) rồi nhấn **Enter** để tự động ghi nhận giờ vào `checkinTime` và chuyển sang `DA_GUI` đúng số ô tủ.
  - 4 trạng thái màu sắc trực quan:
    - `DA_GUI`: Đã gửi tủ (Xanh lá)
    - `DA_TRA`: Đã nhận lại cuối giờ (Xanh dương)
    - `KHONG_MANG`: Không mang điện thoại (Xám)
    - `CHUA_GUI`: Chưa gửi / Vắng / Quên (Đỏ cảnh báo)
- **Hai chế độ xem song song:**
  - **Sơ đồ tủ điện thoại (`LockerGrid`):** Lưới 50 ô tủ (`01` → `50`), nhấn trực tiếp vào từng ô để chuyển đổi nhanh trạng thái (`CHUA_GUI` → `DA_GUI` → `DA_TRA` → `KHONG_MANG`).
  - **Bảng chi tiết (`AttendanceTable`):** Hiển thị Mã HS, Họ tên, Số ô tủ, Trạng thái, Giờ vào, Giờ trả ĐT và ghi chú nhanh inline.
- **Thao tác cuối giờ & Xuất báo cáo chuẩn tiếng Việt:**
  - 4 thẻ thống kê thời gian thực: *Sĩ số lớp*, *Đã điểm danh*, *Đang giữ trong tủ*, *Chưa gửi / Vắng*.
  - Nút **"Trả tất cả điện thoại"** chuyển đồng loạt toàn bộ học sinh `DA_GUI` sang `DA_TRA` và ghi nhận giờ trả.
  - Nút **"Xuất Excel (.xlsx)"** và **"Xuất CSV (UTF-8 BOM)"** với tên file tự động `diemdanh-thaydiep_<Lop>_<Ngay>.xlsx` và `diemdanh-thaydiep_<Lop>_<Ngay>.csv`.

---

## 2. Chạy thử cục bộ

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

Kiểm tra chất lượng mã nguồn:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## 3. Hướng dẫn triển khai lên `https://diemdanh-thaydiep.vercel.app`

### Cách 1: Đẩy trực tiếp 1 lệnh qua Vercel CLI (Khuyên dùng)

Chạy lệnh sau ngay trong thư mục dự án `diemdanh-thaydiep`:

```bash
npx vercel --prod --name diemdanh-thaydiep
```

- Lần đầu tiên, xác nhận đăng nhập tài khoản Vercel và giữ nguyên cấu hình Next.js mặc định.
- Hệ thống tự động build và xuất bản trực tiếp tại **`https://diemdanh-thaydiep.vercel.app`**.

### Cách 2: Kết nối GitHub → Vercel (CI/CD tự động)

1. Đẩy mã nguồn dự án `diemdanh-thaydiep` lên GitHub repository (ví dụ `trungcapphothong/diemdanh-thaydiep`).
2. Truy cập [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → chọn `diemdanh-thaydiep`.
3. Đặt **Project Name** là `diemdanh-thaydiep`, giữ mặc định **Framework Preset: Next.js**, nhấn **Deploy**.

> File `vercel.json` đã cấu hình sẵn vùng máy chủ Singapore (`sin1`) cho tốc độ truy cập tối ưu tại Việt Nam.

---

## 4. Cấu trúc mã nguồn & Hướng nâng cấp Cơ sở dữ liệu

```text
diemdanh-thaydiep/
├── app/
│   ├── globals.css             # Hệ màu thương hiệu Hệ sinh thái Thầy Điệp & Tailwind v4
│   ├── icon.svg                # Biểu tượng thương hiệu SVG
│   ├── layout.tsx              # RootLayout (vi), font Be Vietnam Pro + JetBrains Mono, SEO
│   └── page.tsx                # Trang chính
├── components/
│   ├── AttendanceApp.tsx       # Điều phối tổng thể state, quét QR, modal & xuất/nhập
│   ├── Navbar.tsx              # Header "Điểm danh & Quản lý Điện thoại — Thầy Điệp"
│   ├── ControlBar.tsx          # Chọn lớp, ngày, Nhập CSV/Excel, Xuất Excel/CSV, Khôi phục mẫu
│   ├── StatsCards.tsx          # 4 thẻ thống kê thời gian thực
│   ├── ScannerBar.tsx          # Ô quét mã QR/Barcode auto-focus & Trả tất cả điện thoại
│   ├── LockerGrid.tsx          # Sơ đồ 50 ô tủ điện thoại (01 → 50)
│   ├── AttendanceTable.tsx     # Bảng chi tiết điểm danh & ghi chú nhanh
│   ├── ImportModal.tsx         # Hộp thoại nhập danh sách CSV/Excel (MaHS, HoTen, SoTu)
│   ├── ConfirmModal.tsx        # Hộp thoại xác nhận thao tác
│   └── Footer.tsx              # Footer © Hệ sinh thái Thầy Điệp — TT GDNN-GDTX Thủ Đức
├── lib/
│   ├── mockData.ts             # Dữ liệu mẫu 6 lớp (10A5 50 HS, 10A3, 11A4, 12A2, 12T2, 12T3)
│   ├── storage.ts              # Interface AttendanceRepository + LocalStorageAttendanceRepository
│   ├── excel.ts                # Xuất/nhập Excel (.xlsx) & CSV UTF-8 BOM (SheetJS)
│   ├── status.ts               # Định nghĩa 4 trạng thái & hàm xử lý tiếng Việt
│   └── sound.ts                # Âm thanh bíp Web Audio API khi quét mã
├── types/
│   └── index.ts                # Định nghĩa TypeScript interfaces
└── vercel.json                 # Cấu hình tối ưu Vercel (region sin1)
```

### Nâng cấp lên Supabase hoặc Vercel Postgres

Mọi thao tác lưu trữ dữ liệu đều đi qua interface `AttendanceRepository` trong `lib/storage.ts`. Khi cần đồng bộ nhiều thiết bị với Supabase hoặc Vercel Postgres, chỉ cần triển khai class mới implement `AttendanceRepository` và cập nhật hàm `getAttendanceRepository()` mà không phải sửa các component giao diện.

---

© Hệ sinh thái Thầy Điệp — TT GDNN-GDTX Thủ Đức

import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const beVietnamPro = Be_Vietnam_Pro({
  variable: '--font-be-vietnam-pro',
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://diemdanh-thaydiep.vercel.app'),
  title:
    'Điểm danh & Quản lý Điện thoại — Thầy Điệp | TT GDNN-GDTX Thủ Đức',
  description:
    'Hệ thống Điểm danh nhanh bằng mã QR/Barcode & Quản lý sơ đồ 50 ô tủ điện thoại trong giờ học thuộc Hệ sinh thái Thầy Điệp (thaydiep.pro / montinhoc.vercel.app) tại Trung tâm GDNN-GDTX Thủ Đức.',
  applicationName: 'Điểm danh & Quản lý Điện thoại — Thầy Điệp',
  authors: [{ name: 'Thầy Trương Minh Điệp — TT GDNN-GDTX Thủ Đức' }],
  keywords: [
    'diemdanh-thaydiep',
    'điểm danh học sinh',
    'quản lý tủ điện thoại',
    'Thầy Điệp',
    'TT GDNN-GDTX Thủ Đức',
    'thaydiep.pro',
    'montinhoc.vercel.app',
  ],
  openGraph: {
    title: 'Điểm danh & Quản lý Điện thoại — Thầy Điệp',
    description:
      'Quét mã QR/Barcode, quản lý sơ đồ 50 ô tủ điện thoại và xuất báo cáo Excel/CSV chuẩn tiếng Việt cho 6 lớp tại TT GDNN-GDTX Thủ Đức.',
    url: 'https://diemdanh-thaydiep.vercel.app',
    siteName: 'Hệ sinh thái Thầy Điệp',
    locale: 'vi_VN',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#0F4C81',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        {children}
      </body>
    </html>
  );
}

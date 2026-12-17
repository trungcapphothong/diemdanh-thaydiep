'use client';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-sm text-slate-600 sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <p className="font-medium text-slate-700">
          © Hệ sinh thái Thầy Điệp — TT GDNN-GDTX Thủ Đức
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span>Lưu trữ cục bộ an toàn (LocalStorage · Sẵn sàng nâng cấp Supabase/Postgres)</span>
          <span className="hidden sm:inline text-slate-300">|</span>
          <a
            href="https://thaydiep.pro"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#0F4C81] hover:underline"
          >
            thaydiep.pro
          </a>
          <a
            href="https://montinhoc.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#0F4C81] hover:underline"
          >
            montinhoc.vercel.app
          </a>
        </div>
      </div>
    </footer>
  );
}

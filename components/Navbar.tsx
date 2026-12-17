'use client';

import {
  BookOpen,
  ExternalLink,
  Globe,
  Smartphone,
} from 'lucide-react';

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0F4C81] text-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur-xs">
            <Smartphone className="h-5 w-5 text-amber-300" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-white sm:text-lg leading-tight">
              Điểm danh &amp; Quản lý Điện thoại — Thầy Điệp
            </h1>
            <p className="truncate text-xs text-sky-100/90 font-medium">
              Hệ sinh thái Thầy Điệp · TT GDNN-GDTX Thủ Đức
            </p>
          </div>
        </div>

        {/* Ecosystem Quick Links */}
        <nav
          aria-label="Liên kết Hệ sinh thái Thầy Điệp"
          className="flex items-center gap-2"
        >
          <a
            id="nav-link-thaydiep"
            href="https://thaydiep.pro"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:text-sm"
          >
            <Globe className="h-3.5 w-3.5 text-sky-200" aria-hidden="true" />
            <span>thaydiep.pro</span>
            <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
          </a>

          <a
            id="nav-link-montinhoc"
            href="https://montinhoc.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-xs transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-sm"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xs:inline">Môn Tin học</span>
            <span className="xs:hidden sm:inline">montinhoc.vercel.app</span>
            <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}

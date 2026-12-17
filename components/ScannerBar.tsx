'use client';

import type { FormEvent, RefObject } from 'react';
import {
  CheckCheck,
  CornerDownLeft,
  QrCode,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { ScanMode } from '@/types';

interface ScannerBarProps {
  inputRef: RefObject<HTMLInputElement | null>;
  query: string;
  scanMode: ScanMode;
  soundEnabled: boolean;
  inLockerCount: number;
  onQueryChange: (value: string) => void;
  onSubmitScan: (rawInput: string) => void;
  onChangeScanMode: (mode: ScanMode) => void;
  onToggleSound: () => void;
  onReturnAllPhones: () => void;
}

export function ScannerBar({
  inputRef,
  query,
  scanMode,
  soundEnabled,
  inLockerCount,
  onQueryChange,
  onSubmitScan,
  onChangeScanMode,
  onToggleSound,
  onReturnAllPhones,
}: ScannerBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim()) return;
    onSubmitScan(query);
  };

  return (
    <section
      aria-label="Quét mã QR, Barcode và thao tác cuối giờ"
      className="card-surface rounded-xl p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Scanner / Search Form */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#0F4C81]">
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </div>
            <input
              ref={inputRef}
              id="input-qr-scanner"
              type="text"
              autoFocus
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Quét mã QR / Barcode hoặc nhập Mã HS, Số tủ (01–50), Họ tên rồi nhấn Enter..."
              aria-label="Ô tìm kiếm hoặc quét mã QR, Barcode học sinh"
              className="h-11 w-full rounded-xl border-2 border-[#0F4C81]/30 bg-slate-50/70 pl-11 pr-20 text-sm font-medium text-slate-900 placeholder:text-slate-400 transition focus:border-[#0F4C81] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0F4C81]/10"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  onQueryChange('');
                  inputRef.current?.focus();
                }}
                aria-label="Xóa nội dung tìm kiếm"
                className="absolute inset-y-0 right-10 flex items-center px-2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              id="btn-scan-submit"
              type="submit"
              title="Xác nhận quét (Enter)"
              className="absolute inset-y-1.5 right-1.5 inline-flex items-center justify-center rounded-lg bg-[#0F4C81] px-2.5 text-white transition hover:bg-[#0A365C]"
            >
              <CornerDownLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Scan Mode Toggle + Sound */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Chế độ khi quét mã"
              className="inline-flex h-11 items-center rounded-xl border border-slate-200 bg-slate-100 p-1"
            >
              <button
                id="btn-scan-mode-checkin"
                type="button"
                onClick={() => {
                  onChangeScanMode('CHECKIN');
                  inputRef.current?.focus();
                }}
                className={`h-9 rounded-lg px-3 text-xs font-semibold transition ${
                  scanMode === 'CHECKIN'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Gửi tủ
              </button>
              <button
                id="btn-scan-mode-return"
                type="button"
                onClick={() => {
                  onChangeScanMode('RETURN');
                  inputRef.current?.focus();
                }}
                className={`h-9 rounded-lg px-3 text-xs font-semibold transition ${
                  scanMode === 'RETURN'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Trả máy
              </button>
            </div>

            <button
              id="btn-toggle-sound"
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'Tắt âm thanh quét' : 'Bật âm thanh quét'}
              aria-label={soundEnabled ? 'Tắt âm thanh quét' : 'Bật âm thanh quét'}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                soundEnabled
                  ? 'border-sky-200 bg-sky-50 text-[#0F4C81] hover:bg-sky-100'
                  : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </form>

        {/* Return All Phones End-of-Class Action */}
        <div className="flex items-center justify-end lg:border-l lg:border-slate-200 lg:pl-3">
          <button
            id="btn-return-all-phones"
            type="button"
            disabled={inLockerCount === 0}
            onClick={onReturnAllPhones}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0F4C81] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#0A365C] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 lg:w-auto"
          >
            <CheckCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Trả tất cả điện thoại</span>
            {inLockerCount > 0 && (
              <span className="rounded-md bg-white/20 px-1.5 py-0.5 font-mono text-xs tabular-nums">
                {inLockerCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Helper Hints */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <Search className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span>
            Hỗ trợ máy quét cầm tay: quét mã (VD:{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-700">
              10A5-012
            </code>{' '}
            hoặc số tủ{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-700">
              12
            </code>
            ) rồi nhấn <strong className="font-semibold text-slate-700">Enter</strong> để tự động ghi nhận giờ vào &amp;{' '}
            <strong className="font-semibold text-emerald-700">Đã gửi tủ</strong>.
          </span>
        </div>
        <span className="hidden sm:inline text-slate-400">
          Phím tắt: nhấn <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">/</kbd> để quay về ô quét
        </span>
      </div>
    </section>
  );
}

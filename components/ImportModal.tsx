'use client';

import { useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import type { ImportStudentsResult } from '@/types';
import {
  downloadImportTemplate,
  parseStudentsFromFile,
} from '@/lib/excel';

interface ImportModalProps {
  open: boolean;
  classId: string;
  classNameLabel: string;
  onClose: () => void;
  onImportSuccess: (result: ImportStudentsResult) => Promise<void>;
}

export function ImportModal({
  open,
  classId,
  classNameLabel,
  onClose,
  onImportSuccess,
}: ImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  if (!open) return null;

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setIsLoading(true);
    setErrorText(null);
    try {
      const result = await parseStudentsFromFile(file, classId);
      await onImportSuccess(result);
      onClose();
    } catch (err) {
      setErrorText(
        err instanceof Error
          ? err.message
          : 'Không thể đọc tệp danh sách lớp. Vui lòng kiểm tra lại định dạng.'
      );
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-[#0F4C81]">
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="import-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Nhập danh sách {classNameLabel} từ CSV / Excel
              </h2>
              <p className="text-xs text-slate-500">
                Hỗ trợ tệp <code>.xlsx</code>, <code>.xls</code> và <code>.csv</code> (UTF-8)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại nhập danh sách"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Column Specification */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">
            Cấu trúc 3 cột bắt buộc trong file nhập:
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
            <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
              <div className="font-bold text-[#0F4C81]">MaHS</div>
              <div className="mt-0.5 text-slate-500">VD: {classId}-001</div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
              <div className="font-bold text-[#0F4C81]">HoTen</div>
              <div className="mt-0.5 text-slate-500">Nguyễn Bảo An</div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-2 text-center">
              <div className="font-bold text-[#0F4C81]">SoTu</div>
              <div className="mt-0.5 text-slate-500">Số 1 → 50</div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
            <span className="text-slate-500">Chưa có sẵn file mẫu đúng chuẩn?</span>
            <button
              type="button"
              onClick={() => downloadImportTemplate(classId)}
              className="inline-flex items-center gap-1.5 font-semibold text-[#0F4C81] hover:underline"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tải file Excel mẫu</span>
            </button>
          </div>
        </div>

        {/* File Drop / Pick Area */}
        <div className="mt-4">
          <input
            ref={fileInputRef}
            id="input-import-file"
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => handleFileSelected(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            disabled={isLoading}
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center transition hover:border-[#0F4C81] hover:bg-sky-50/50 disabled:opacity-60"
          >
            <Upload className="h-7 w-7 text-[#0F4C81]" aria-hidden="true" />
            <span className="mt-2 text-sm font-semibold text-slate-800">
              {isLoading
                ? 'Đang đọc dữ liệu học sinh...'
                : 'Chọn tệp .xlsx, .xls hoặc .csv từ máy tính'}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              Danh sách mới sẽ cập nhật ngay cho {classNameLabel} (tối đa 50 ô tủ)
            </span>
          </button>
        </div>

        {errorText && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorText}</span>
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

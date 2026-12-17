'use client';

import {
  Calendar,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  RotateCcw,
  Upload,
} from 'lucide-react';
import type { ClassInfo } from '@/types';

interface ControlBarProps {
  classes: ClassInfo[];
  selectedClassId: string;
  selectedDate: string;
  onSelectClass: (classId: string) => void;
  onSelectDate: (date: string) => void;
  onOpenImport: () => void;
  onRequestReset: () => void;
  onExportExcel: () => void;
  onExportCsv: () => void;
}

export function ControlBar({
  classes,
  selectedClassId,
  selectedDate,
  onSelectClass,
  onSelectDate,
  onOpenImport,
  onRequestReset,
  onExportExcel,
  onExportCsv,
}: ControlBarProps) {
  const activeClass = classes.find((c) => c.id === selectedClassId);

  return (
    <section
      aria-label="Bộ lọc lớp học, ngày và thao tác dữ liệu"
      className="card-surface rounded-xl p-4"
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        {/* Left: Class & Date Selectors */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:flex xl:items-end">
          <div className="min-w-[200px]">
            <label
              htmlFor="select-class"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              <GraduationCap className="h-3.5 w-3.5 text-[#0F4C81]" aria-hidden="true" />
              <span>Lớp học</span>
            </label>
            <select
              id="select-class"
              value={selectedClassId}
              onChange={(e) => onSelectClass(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 shadow-2xs transition focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} — {cls.homeroomTeacher}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[180px]">
            <label
              htmlFor="input-attendance-date"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              <Calendar className="h-3.5 w-3.5 text-[#0F4C81]" aria-hidden="true" />
              <span>Ngày điểm danh</span>
            </label>
            <input
              id="input-attendance-date"
              type="date"
              value={selectedDate}
              onChange={(e) => onSelectDate(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm font-medium text-slate-900 shadow-2xs transition focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20"
            />
          </div>

          {activeClass && (
            <div className="hidden items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 2xl:flex">
              <span>
                GVCN:{' '}
                <strong className="font-semibold text-slate-900">
                  {activeClass.homeroomTeacher}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Right: Data Import / Export / Reset Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-import-students"
            type="button"
            onClick={onOpenImport}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-[#0F4C81] hover:bg-sky-50 hover:text-[#0F4C81] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C81] sm:text-sm"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Nhập CSV / Excel</span>
          </button>

          <button
            id="btn-export-excel"
            type="button"
            onClick={onExportExcel}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:text-sm"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>Xuất Excel (.xlsx)</span>
          </button>

          <button
            id="btn-export-csv"
            type="button"
            onClick={onExportCsv}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:text-sm"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Xuất CSV</span>
          </button>

          <button
            id="btn-reset-mock"
            type="button"
            onClick={onRequestReset}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:text-sm"
            title="Khôi phục toàn bộ 6 lớp về dữ liệu mẫu ban đầu"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Khôi phục mẫu</span>
          </button>
        </div>
      </div>
    </section>
  );
}

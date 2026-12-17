'use client';

import { Smartphone } from 'lucide-react';
import type { FilterStatus, PhoneStatus, StudentAttendanceRow } from '@/types';
import { LOCKER_CAPACITY } from '@/lib/mockData';
import {
  STATUS_CYCLE_ORDER,
  STATUS_META,
  formatLockerNumber,
  getShortVietnameseName,
} from '@/lib/status';

interface LockerGridProps {
  rows: StudentAttendanceRow[];
  totalClassStudents: number;
  filterStatus: FilterStatus;
  searchQuery: string;
  highlightedLocker: number | null;
  onCycleLockerStatus: (maHS: string) => void;
  onSelectFilter: (filter: FilterStatus) => void;
}

export function LockerGrid({
  rows,
  totalClassStudents,
  filterStatus,
  searchQuery,
  highlightedLocker,
  onCycleLockerStatus,
  onSelectFilter,
}: LockerGridProps) {
  const rowByLocker = new Map<number, StudentAttendanceRow>();
  for (const row of rows) {
    rowByLocker.set(row.student.soTu, row);
  }

  const slots = Array.from({ length: LOCKER_CAPACITY }, (_, i) => i + 1);
  const isFiltered = filterStatus !== 'ALL' || searchQuery.trim().length > 0;

  return (
    <div className="space-y-4">
      {/* Legend + Status Filter Chips */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectFilter('ALL')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
              filterStatus === 'ALL'
                ? 'border-[#0F4C81] bg-[#0F4C81] text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            <span>Tất cả ({totalClassStudents})</span>
          </button>

          {(['DA_GUI', 'DA_TRA', 'KHONG_MANG', 'CHUA_GUI'] as PhoneStatus[]).map(
            (statusKey) => {
              const meta = STATUS_META[statusKey];
              const active = filterStatus === statusKey;
              return (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => onSelectFilter(active ? 'ALL' : statusKey)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? meta.buttonActiveClass
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      active ? 'bg-white' : meta.dotClass
                    }`}
                    aria-hidden="true"
                  />
                  <span>{meta.label}</span>
                </button>
              );
            }
          )}
        </div>

        <p className="text-xs text-slate-500">
          Nhấn ô tủ để đổi nhanh:{' '}
          <span className="font-semibold text-slate-700">
            {STATUS_CYCLE_ORDER.map((s) => STATUS_META[s].shortLabel).join(' → ')}
          </span>
        </p>
      </div>

      {/* 50-Slot Physical Phone Locker Grid (10 columns x 5 rows on desktop) */}
      <div
        role="grid"
        aria-label="Sơ đồ tủ điện thoại 50 ô từ 01 đến 50"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10"
      >
        {slots.map((slotNumber) => {
          const item = rowByLocker.get(slotNumber);
          const lockerLabel = formatLockerNumber(slotNumber);

          if (!item) {
            return (
              <div
                key={slotNumber}
                aria-label={`Ô tủ ${lockerLabel} trống`}
                className={`flex min-h-[96px] flex-col justify-between rounded-xl border border-dashed p-2.5 text-slate-400 transition ${
                  isFiltered
                    ? 'border-slate-200/70 bg-slate-50/40 opacity-45'
                    : 'border-slate-200 bg-slate-50/80'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-400">
                    {lockerLabel}
                  </span>
                  <Smartphone
                    className="h-3.5 w-3.5 opacity-30"
                    aria-hidden="true"
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  {isFiltered ? 'Ẩn theo lọc' : 'Ô trống'}
                </span>
              </div>
            );
          }

          const { student, record } = item;
          const meta = STATUS_META[record.status];
          const isHighlighted = highlightedLocker === slotNumber;
          const displayTime =
            record.status === 'DA_TRA'
              ? record.returnTime || record.checkinTime
              : record.checkinTime;

          return (
            <button
              key={slotNumber}
              id={`locker-slot-${lockerLabel}`}
              type="button"
              onClick={() => onCycleLockerStatus(student.maHS)}
              title={`Ô ${lockerLabel} · ${student.hoTen} (${student.maHS}) · ${meta.label}${
                record.checkinTime ? ` · Vào: ${record.checkinTime}` : ''
              }${record.returnTime ? ` · Trả: ${record.returnTime}` : ''}`}
              className={`group relative flex min-h-[96px] flex-col justify-between rounded-xl border p-2.5 text-left transition duration-150 hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C81] ${
                meta.cellClass
              } ${
                isHighlighted ? `${meta.cellActiveRing} animate-locker-flash` : ''
              }`}
            >
              {/* Top row: Locker number + Status dot */}
              <div className="flex items-center justify-between gap-1">
                <span className="rounded-md bg-white/80 px-1.5 py-0.5 font-mono text-xs font-extrabold tracking-tight text-slate-900 shadow-2xs">
                  {lockerLabel}
                </span>
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white ${meta.dotClass}`}
                  aria-hidden="true"
                />
              </div>

              {/* Student Short Name */}
              <div className="my-1.5 min-w-0">
                <p className="truncate text-xs font-bold leading-snug">
                  {getShortVietnameseName(student.hoTen)}
                </p>
                <p className="truncate font-mono text-[10px] opacity-70">
                  {student.maHS}
                </p>
              </div>

              {/* Bottom row: Status short label + time */}
              <div className="flex items-center justify-between gap-1 border-t border-black/5 pt-1 text-[10px] font-semibold">
                <span className="truncate">{meta.shortLabel}</span>
                {displayTime && (
                  <span className="shrink-0 font-mono text-[10px] opacity-80">
                    {displayTime.slice(0, 5)}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

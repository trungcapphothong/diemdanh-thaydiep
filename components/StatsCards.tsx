'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Users,
} from 'lucide-react';
import type { AttendanceStats, FilterStatus } from '@/types';

interface StatsCardsProps {
  stats: AttendanceStats;
  activeFilter: FilterStatus;
  onSelectFilter: (filter: FilterStatus) => void;
}

export function StatsCards({
  stats,
  activeFilter,
  onSelectFilter,
}: StatsCardsProps) {
  const cards: Array<{
    id: string;
    label: string;
    value: number;
    subtext: string;
    icon: React.ReactNode;
    accentText: string;
    iconBg: string;
    filterValue: FilterStatus;
  }> = [
    {
      id: 'stat-total',
      label: 'Sĩ số lớp',
      value: stats.total,
      subtext: `Tủ tiêu chuẩn 50 ô · Đã trả: ${stats.returned}`,
      icon: <Users className="h-5 w-5 text-[#0F4C81]" aria-hidden="true" />,
      accentText: 'text-[#0F4C81]',
      iconBg: 'bg-sky-50 border border-sky-100',
      filterValue: 'ALL',
    },
    {
      id: 'stat-checked-in',
      label: 'Đã điểm danh',
      value: stats.checkedIn,
      subtext: `${stats.attendanceRate.toFixed(1)}% có mặt · Không mang ĐT: ${stats.noPhone}`,
      icon: (
        <CheckCircle2 className="h-5 w-5 text-blue-600" aria-hidden="true" />
      ),
      accentText: 'text-blue-700',
      iconBg: 'bg-blue-50 border border-blue-100',
      filterValue: 'ALL',
    },
    {
      id: 'stat-in-locker',
      label: 'Đang giữ trong tủ',
      value: stats.inLocker,
      subtext:
        stats.inLocker > 0
          ? 'Nhấn để lọc các ô đang giữ máy'
          : 'Không còn máy nào trong tủ',
      icon: <Lock className="h-5 w-5 text-emerald-600" aria-hidden="true" />,
      accentText: 'text-emerald-700',
      iconBg: 'bg-emerald-50 border border-emerald-100',
      filterValue: 'DA_GUI',
    },
    {
      id: 'stat-not-submitted',
      label: 'Chưa gửi / Vắng',
      value: stats.notSubmitted,
      subtext:
        stats.notSubmitted > 0
          ? 'Cần kiểm tra nhắc nộp hoặc điểm danh'
          : '100% học sinh đã được xác nhận',
      icon: (
        <AlertTriangle className="h-5 w-5 text-red-600" aria-hidden="true" />
      ),
      accentText: 'text-red-700',
      iconBg: 'bg-red-50 border border-red-100',
      filterValue: 'CHUA_GUI',
    },
  ];

  return (
    <section
      aria-label="Thống kê điểm danh thời gian thực"
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      {cards.map((card) => {
        const isActive =
          card.filterValue !== 'ALL' && activeFilter === card.filterValue;
        return (
          <button
            key={card.id}
            id={card.id}
            type="button"
            onClick={() =>
              onSelectFilter(
                isActive ? 'ALL' : card.filterValue
              )
            }
            className={`card-surface group flex flex-col justify-between rounded-xl p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C81] ${
              isActive ? 'ring-2 ring-[#0F4C81] ring-offset-1' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {card.label}
              </span>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}
              >
                {card.icon}
              </span>
            </div>

            <div className="mt-2">
              <div
                className={`font-mono text-2xl font-bold tabular-nums sm:text-3xl ${card.accentText}`}
              >
                {card.value}
              </div>
              <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                {card.subtext}
              </p>
            </div>
          </button>
        );
      })}
    </section>
  );
}

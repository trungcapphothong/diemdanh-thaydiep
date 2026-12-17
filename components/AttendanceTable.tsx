'use client';

import type { PhoneStatus, StudentAttendanceRow } from '@/types';
import { STATUS_META, formatLockerNumber } from '@/lib/status';

interface AttendanceTableProps {
  rows: StudentAttendanceRow[];
  onSetStatus: (maHS: string, status: PhoneStatus) => void;
  onUpdateNote: (maHS: string, note: string) => void;
}

const STATUS_OPTIONS: PhoneStatus[] = [
  'DA_GUI',
  'DA_TRA',
  'KHONG_MANG',
  'CHUA_GUI',
];

export function AttendanceTable({
  rows,
  onSetStatus,
  onUpdateNote,
}: AttendanceTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
        <p className="text-sm font-semibold text-slate-700">
          Không tìm thấy học sinh phù hợp với bộ lọc hiện tại.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Hãy xóa từ khóa tìm kiếm hoặc chuyển bộ lọc trạng thái về &quot;Tất cả&quot;.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-600">
            <tr>
              <th scope="col" className="w-20 px-4 py-3 text-center">
                Ô tủ
              </th>
              <th scope="col" className="w-32 px-4 py-3">
                Mã HS
              </th>
              <th scope="col" className="min-w-[200px] px-4 py-3">
                Họ và tên
              </th>
              <th scope="col" className="min-w-[230px] px-4 py-3">
                Trạng thái điện thoại
              </th>
              <th scope="col" className="w-28 px-4 py-3">
                Giờ vào
              </th>
              <th scope="col" className="w-32 px-4 py-3">
                Giờ trả ĐT
              </th>
              <th scope="col" className="min-w-[200px] px-4 py-3">
                Ghi chú nhanh
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map(({ student, record }) => {
              const meta = STATUS_META[record.status];
              return (
                <tr
                  key={student.maHS}
                  className="transition hover:bg-slate-50/80"
                >
                  <td className="whitespace-nowrap px-4 py-2.5 text-center">
                    <span className="inline-flex h-8 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs font-bold text-slate-800">
                      {formatLockerNumber(student.soTu)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-semibold text-slate-700">
                    {student.maHS}
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 font-semibold text-slate-900">
                    {student.hoTen}
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                          aria-hidden="true"
                        />
                        {meta.shortLabel}
                      </span>

                      <select
                        aria-label={`Đổi trạng thái của ${student.hoTen}`}
                        value={record.status}
                        onChange={(e) =>
                          onSetStatus(student.maHS, e.target.value as PhoneStatus)
                        }
                        className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 transition focus:border-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20"
                      >
                        {STATUS_OPTIONS.map((statusKey) => (
                          <option key={statusKey} value={statusKey}>
                            {STATUS_META[statusKey].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs tabular-nums text-slate-700">
                    {record.checkinTime ? (
                      <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                        {record.checkinTime}
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs tabular-nums text-slate-700">
                    {record.returnTime ? (
                      <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold text-blue-800">
                        {record.returnTime}
                      </span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>

                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={record.note}
                      onChange={(e) =>
                        onUpdateNote(student.maHS, e.target.value)
                      }
                      placeholder="Thêm ghi chú..."
                      aria-label={`Ghi chú cho ${student.hoTen}`}
                      className="h-8 w-full rounded-lg border border-transparent bg-slate-50 px-2.5 text-xs text-slate-700 placeholder:text-slate-400 transition hover:border-slate-200 focus:border-[#0F4C81] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/15"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

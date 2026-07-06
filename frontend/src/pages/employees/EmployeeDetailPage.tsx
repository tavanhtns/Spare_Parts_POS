import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft, Pencil, Trash2, User, Phone, Mail, MapPin, Hash,
  Briefcase, Calendar, Clock, Banknote,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import { EmployeeForm } from './components/EmployeeForm';
import type { Employee } from '@pos/shared';

/* ─── Mock data ─────────────────────────────────────────── */
const MOCK_DB: Record<string, Employee> = {
  emp001: { employeeId: 'emp001', tenantId: 't1', code: 'EMP-001', name: 'ທ. ສົມສາກ ພົມມະວົງ',   phone: '020-5555-0101', email: 'somsak@pos.com',    position: 'ຜູ້ຈັດການສາງ',    department: 'ສາງ',    salary: 3500000, startDate: '2024-01-15', status: 'ACTIVE',   createdAt: '2024-01-15T08:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  emp002: { employeeId: 'emp002', tenantId: 't1', code: 'EMP-002', name: 'ນ. ບຸດສະດີ ວົງສາ',     phone: '020-6666-0202', email: 'boudsady@pos.com', position: 'ພະນັກງານຂາຍ',    department: 'ຂາຍ',   salary: 2800000, startDate: '2024-03-01', status: 'ACTIVE',   createdAt: '2024-03-01T08:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  emp003: { employeeId: 'emp003', tenantId: 't1', code: 'EMP-003', name: 'ທ. ຄຳໄລ ສີທຳມະວົງ',  phone: '030-7777-0303', position: 'ພະນັກງານຂາຍ',    department: 'ຂາຍ',   salary: 2800000, startDate: '2024-06-01', status: 'ACTIVE',   createdAt: '2024-06-01T08:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
  emp004: { employeeId: 'emp004', tenantId: 't1', code: 'EMP-004', name: 'ນ. ມາລີ ແກ້ວສີ',       phone: '020-8888-0404', position: 'ນັກບັນຊີ',          department: 'ການເງິນ', salary: 3200000, startDate: '2023-09-01', status: 'ACTIVE',   createdAt: '2023-09-01T08:00:00Z', updatedAt: '2026-05-01T00:00:00Z' },
  emp005: { employeeId: 'emp005', tenantId: 't1', code: 'EMP-005', name: 'ທ. ວິໄລ ດວງມາໄລ',     phone: '020-9999-0505', position: 'ພະນັກງານສາງ',    department: 'ສາງ',    salary: 2500000, startDate: '2025-01-10', endDate: '2026-04-30', status: 'INACTIVE', createdAt: '2025-01-10T08:00:00Z', updatedAt: '2026-04-30T00:00:00Z' },
};

const STATUS_LABEL: Record<string, string> = { ACTIVE: 'ກຳລັງໃຊ້ງານ', INACTIVE: 'ປິດໃຊ້ງານ' };
const STATUS_COLOR: Record<string, string> = {
  ACTIVE:   'bg-green-50 text-green-600',
  INACTIVE: 'bg-red-50 text-red-500',
};
const STATUS_DOT: Record<string, string> = {
  ACTIVE:   'bg-green-500',
  INACTIVE: 'bg-red-400',
};

function getInitials(name: string) {
  return name.split(' ').filter(Boolean).slice(-2).map(w => w.charAt(0)).join('').slice(0, 2);
}

function calcMonths(startDate: string, endDate?: string): number {
  const s = new Date(startDate);
  const e = endDate ? new Date(endDate) : new Date();
  return Math.max(0, (e.getFullYear() - s.getFullYear()) * 12 + (e.getMonth() - s.getMonth()));
}

type DetailTab = 'work' | 'timeline';

/* ─── Page ──────────────────────────────────────────────── */
export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currency } = useSettingsStore();
  const [employee, setEmployee] = useState<Employee | undefined>(() =>
    Object.values(MOCK_DB).find(e => e.employeeId === id)
  );
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState<DetailTab>('work');

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400 gap-3">
        <User size={40} className="opacity-30" />
        <p>ບໍ່ພົບຂໍ້ມູນພະນັກງານ</p>
        <button onClick={() => navigate('/employees')} className="text-brand-500 text-sm hover:underline">← ກັບຄືນ</button>
      </div>
    );
  }

  const months = calcMonths(employee.startDate, employee.endDate);

  return (
    <div className="space-y-5">

      {/* ── Back bar ── */}
      <div className="flex items-center gap-2">
        <button onClick={() => navigate('/employees')}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700 transition-colors">
          <ArrowLeft size={15} /> ພະນັກງານ
        </button>
        <span className="text-slate-300">/</span>
        <span className="text-sm text-slate-600 font-medium">{employee.name}</span>
      </div>

      {/* ── Hero ── */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <div className="flex items-center gap-5">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {employee.avatarUrl
              ? <img src={employee.avatarUrl} alt={employee.name} className="w-16 h-16 rounded-2xl object-cover" />
              : (
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold bg-brand-100 text-brand-700">
                  {getInitials(employee.name)}
                </div>
              )
            }
          </div>

          {/* Name + badges */}
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-slate-800 leading-tight truncate">{employee.name}</h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="font-mono text-xs text-brand-700 bg-brand-50 px-2 py-0.5 rounded-lg">{employee.code}</span>
              <span className="text-xs text-slate-500 bg-slate-50 px-2 py-0.5 rounded-lg flex items-center gap-1">
                <Briefcase size={10} /> {employee.position}
              </span>
              <button
                onClick={() => {
                  const next = employee.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
                  setEmployee(prev => prev ? { ...prev, status: next } : prev);
                  toast.success(`ປ່ຽນສະຖານະເປັນ "${STATUS_LABEL[next]}" ສຳເລັດ`);
                }}
                className={cn('inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full font-medium transition-all hover:opacity-80', STATUS_COLOR[employee.status])}
              >
                <span className={cn('w-1.5 h-1.5 rounded-full', STATUS_DOT[employee.status])} />
                {STATUS_LABEL[employee.status] ?? employee.status}
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-center px-4 py-2.5 rounded-xl bg-brand-50">
              <p className="text-xs text-slate-400 whitespace-nowrap">ອາຍຸງານ</p>
              <p className="text-lg font-bold text-brand-700">{months}</p>
              <p className="text-[10px] text-slate-400">ເດືອນ</p>
            </div>
            <div className="text-center px-4 py-2.5 rounded-xl bg-emerald-50">
              <p className="text-xs text-slate-400 whitespace-nowrap">ເງິນເດືອນ</p>
              <p className="text-sm font-bold text-emerald-600">{formatCurrency(employee.salary, currency)}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={() => setEditing(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-brand-500 border border-brand-500 hover:bg-brand-50 transition-colors">
              <Pencil size={13} /> ແກ້ໄຂ
            </button>
            <button className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 border border-slate-200 transition-colors">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Body: 1/3 + 2/3 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left: contact + info */}
        <div className="space-y-4">

          {/* Contact */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4">ຂໍ້ມູນຕິດຕໍ່</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                  <Phone size={13} className="text-brand-500" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">ເບີໂທ</p>
                  <p className="text-sm font-medium text-slate-700">{employee.phone}</p>
                </div>
              </div>
              {employee.email && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                    <Mail size={13} className="text-brand-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400">ອີເມວ</p>
                    <p className="text-sm font-medium text-slate-700 truncate">{employee.email}</p>
                  </div>
                </div>
              )}
              {employee.address && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                    <MapPin size={13} className="text-brand-500" />
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">ທີ່ຢູ່</p>
                    <p className="text-sm font-medium text-slate-700">{employee.address}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4 flex items-center gap-1.5">
              <Hash size={11} /> ຂໍ້ມູນທົ່ວໄປ
            </h3>
            <div className="space-y-0">
              {[
                { label: 'ລະຫັດ',      value: employee.code,       mono: true },
                { label: 'ຕຳແໜ່ງ',    value: employee.position },
                { label: 'ພະແນກ',     value: employee.department },
                { label: 'ສະຖານະ',    value: STATUS_LABEL[employee.status] ?? employee.status },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between py-2.5 border-b border-slate-50 last:border-0">
                  <span className="text-xs text-slate-400">{row.label}</span>
                  <span className={`text-xs font-medium ${(row as { mono?: boolean }).mono ? 'font-mono text-brand-700' : 'text-slate-700'}`}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile stats */}
          <div className="md:hidden grid grid-cols-2 gap-3">
            <div className="bg-brand-50 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">ອາຍຸງານ</p>
              <p className="text-2xl font-bold text-brand-700">{months}</p>
              <p className="text-[10px] text-slate-400">ເດືອນ</p>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">ເງິນເດືອນ</p>
              <p className="text-base font-bold text-emerald-600">{formatCurrency(employee.salary, currency)}</p>
            </div>
          </div>
        </div>

        {/* Right: tabbed detail */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-100">
            {([
              { key: 'work',     label: 'ຂໍ້ມູນວຽກ',    icon: <Briefcase size={13} /> },
              { key: 'timeline', label: 'ໄລຍະເວລາ',     icon: <Calendar size={13} /> },
            ] as { key: DetailTab; label: string; icon: React.ReactNode }[]).map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={cn(
                  'flex items-center gap-2 px-5 py-4 text-xs font-medium border-b-2 -mb-px transition-colors',
                  tab === t.key
                    ? 'border-brand-500 text-brand-500'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                )}>
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>

          {/* Work tab */}
          {tab === 'work' && (
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">ຂໍ້ມູນຕຳແໜ່ງ</h4>
                  <div className="space-y-0">
                    {[
                      { label: 'ຕຳແໜ່ງ',   value: employee.position },
                      { label: 'ພະແນກ',    value: employee.department },
                      { label: 'ລະຫັດ',     value: employee.code, mono: true },
                      { label: 'ສະຖານະ',   value: STATUS_LABEL[employee.status] ?? employee.status },
                    ].map(row => (
                      <div key={row.label} className="flex items-start justify-between py-2.5 border-b border-slate-50 last:border-0">
                        <span className="text-xs text-slate-400">{row.label}</span>
                        <span className={`text-xs font-medium text-right ${(row as { mono?: boolean }).mono ? 'font-mono text-brand-700' : 'text-slate-700'}`}>
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">ເງິນເດືອນ & ອາຍຸງານ</h4>
                  <div className="space-y-0">
                    {[
                      { label: 'ເງິນເດືອນ',   value: formatCurrency(employee.salary, currency) },
                      { label: 'ເລີ່ມວຽກ',    value: formatDate(employee.startDate) },
                      { label: 'ອາຍຸງານ',     value: `${months} ເດືອນ` },
                      ...(employee.endDate ? [{ label: 'ວັນທີອອກ', value: formatDate(employee.endDate) }] : []),
                    ].map(row => (
                      <div key={row.label} className="flex items-start justify-between py-2.5 border-b border-slate-50 last:border-0">
                        <span className="text-xs text-slate-400">{row.label}</span>
                        <span className="text-xs font-medium text-slate-700 text-right">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {employee.note && (
                <div className="mt-5 pt-5 border-t border-slate-50">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">ໝາຍເຫດ</h4>
                  <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3">{employee.note}</p>
                </div>
              )}
            </div>
          )}

          {/* Timeline tab */}
          {tab === 'timeline' && (
            <div className="p-6">
              <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-100" />
                <div className="space-y-6 pl-12">
                  {[
                    {
                      icon: <Clock size={14} />,
                      color: 'bg-brand-100 text-brand-600',
                      title: 'ເລີ່ມເຮັດວຽກ',
                      date: formatDate(employee.startDate),
                      desc: `ເຂົ້າຮ່ວມເປັນ${employee.position} ພາຍໃຕ້ ${employee.department}`,
                    },
                    {
                      icon: <Banknote size={14} />,
                      color: 'bg-emerald-100 text-emerald-600',
                      title: 'ເງິນເດືອນປັດຈຸບັນ',
                      date: formatDate(employee.startDate),
                      desc: formatCurrency(employee.salary, currency) + ' / ເດືອນ',
                    },
                    ...(employee.endDate ? [{
                      icon: <User size={14} />,
                      color: 'bg-red-100 text-red-500',
                      title: 'ອອກຈາກວຽກ',
                      date: formatDate(employee.endDate),
                      desc: `ສິ້ນສຸດການເຮັດວຽກ ຫລັງ ${months} ເດືອນ`,
                    }] : []),
                  ].map((ev, i) => (
                    <div key={i} className="relative">
                      {/* Dot */}
                      <div className={cn('absolute -left-9 w-8 h-8 rounded-xl flex items-center justify-center', ev.color)}>
                        {ev.icon}
                      </div>
                      <div className="bg-slate-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-semibold text-slate-700">{ev.title}</p>
                          <span className="text-xs text-slate-400">{ev.date}</span>
                        </div>
                        <p className="text-xs text-slate-500">{ev.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <EmployeeForm
        open={editing}
        onClose={() => setEditing(false)}
        employee={employee}
        onSave={(data) => {
          if (!employee) return;
          setEmployee(prev => prev ? { ...prev, ...data } : prev);
        }}
      />
    </div>
  );
}

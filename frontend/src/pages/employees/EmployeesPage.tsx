import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Plus, Search, Phone, Mail, Briefcase, UserCheck, Eye, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { EmployeeForm } from './components/EmployeeForm';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { useSettingsStore } from '@/stores/settingsStore';
import type { Employee } from '@pos/shared';

const MOCK_EMPLOYEES: Employee[] = [
  {
    employeeId: 'emp001', tenantId: 't1', code: 'EMP-001',
    name: 'ທ. ສົມສາກ ພົມມະວົງ', phone: '020-5555-0101',
    email: 'somsak@pos.com', position: 'ຜູ້ຈັດການສາງ', department: 'ສາງ',
    salary: 3500000, startDate: '2024-01-15', status: 'ACTIVE',
    createdAt: '2024-01-15T08:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    employeeId: 'emp002', tenantId: 't1', code: 'EMP-002',
    name: 'ນ. ບຸດສະດີ ວົງສາ', phone: '020-6666-0202',
    email: 'boudsady@pos.com', position: 'ພະນັກງານຂາຍ', department: 'ຂາຍ',
    salary: 2800000, startDate: '2024-03-01', status: 'ACTIVE',
    createdAt: '2024-03-01T08:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    employeeId: 'emp003', tenantId: 't1', code: 'EMP-003',
    name: 'ທ. ຄຳໄລ ສີທຳມະວົງ', phone: '030-7777-0303',
    position: 'ພະນັກງານຂາຍ', department: 'ຂາຍ',
    salary: 2800000, startDate: '2024-06-01', status: 'ACTIVE',
    createdAt: '2024-06-01T08:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
  },
  {
    employeeId: 'emp004', tenantId: 't1', code: 'EMP-004',
    name: 'ນ. ມາລີ ແກ້ວສີ', phone: '020-8888-0404',
    position: 'ນັກບັນຊີ', department: 'ການເງິນ',
    salary: 3200000, startDate: '2023-09-01', status: 'ACTIVE',
    createdAt: '2023-09-01T08:00:00Z', updatedAt: '2026-05-01T00:00:00Z',
  },
  {
    employeeId: 'emp005', tenantId: 't1', code: 'EMP-005',
    name: 'ທ. ວິໄລ ດວງມາໄລ', phone: '020-9999-0505',
    position: 'ພະນັກງານສາງ', department: 'ສາງ',
    salary: 2500000, startDate: '2025-01-10', endDate: '2026-04-30', status: 'INACTIVE',
    createdAt: '2025-01-10T08:00:00Z', updatedAt: '2026-04-30T00:00:00Z',
  },
];

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: 'ກຳລັງໃຊ້ງານ',
  INACTIVE: 'ປິດໃຊ້ງານ',
};

const STATUS_VARIANT: Record<string, 'success' | 'danger'> = {
  ACTIVE: 'success',
  INACTIVE: 'danger',
};

type ViewMode = 'grid' | 'table';

export default function EmployeesPage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [showForm, setShowForm] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState<Employee | null>(null);
  const { currency } = useSettingsStore();

  const filtered = employees.filter((e) => {
    const matchSearch =
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.code.toLowerCase().includes(search.toLowerCase()) ||
      e.position.toLowerCase().includes(search.toLowerCase()) ||
      e.phone.includes(search);
    const matchStatus = statusFilter === 'ALL' || e.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const counts = {
    ALL: employees.length,
    ACTIVE: employees.filter((e) => e.status === 'ACTIVE').length,
    INACTIVE: employees.filter((e) => e.status === 'INACTIVE').length,
  };

  const handleEdit = (emp: Employee) => {
    setEditEmployee(emp);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditEmployee(null);
    setShowForm(true);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex-1 max-w-sm">
          <Input
            placeholder="ຄົ້ນຫາ ຊື່, ລະຫັດ, ຕຳແໜ່ງ, ເບີໂທ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
        </div>
        <Button size="sm" onClick={handleAdd}>
          <Plus size={16} /> ເພີ່ມພະນັກງານ
        </Button>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1 bg-brand-100 rounded-xl p-1 w-fit">
        {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === s
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-slate-500 hover:text-brand-700'
            }`}
          >
            {{ ALL: 'ທັງໝົດ', ACTIVE: 'ກຳລັງໃຊ້ງານ', INACTIVE: 'ປິດໃຊ້ງານ' }[s]}
            <span className="ml-1.5 bg-brand-200 text-brand-700 rounded-full px-1.5 py-0.5 text-[10px]">
              {counts[s]}
            </span>
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            title="ບໍ່ພົບພະນັກງານ"
            description="ລອງຄົ້ນຫາດ້ວຍຄຳອື່ນ ຫຼື ເພີ່ມພະນັກງານໃໝ່"
            icon={<UserCheck size={40} />}
            action={<Button size="sm" onClick={handleAdd}><Plus size={14} /> ເພີ່ມພະນັກງານ</Button>}
          />
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-100">
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ລະຫັດ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3">ຊື່ພະນັກງານ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ຕຳແໜ່ງ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ພະແນກ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ເບີໂທ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3 whitespace-nowrap">ເລີ່ມວຽກ</th>
                <th className="text-left text-xs font-medium text-slate-500 p-3">ສະຖານະ</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp) => (
                <tr
                  key={emp.employeeId}
                  onClick={() => navigate(`/employees/${emp.employeeId}`)}
                  className="group border-b border-brand-50 hover:bg-brand-50/50 transition-colors cursor-pointer"
                >
                  <td className="p-3 text-xs font-mono text-brand-700 font-semibold">
                    {emp.code}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xs flex-shrink-0">
                        {emp.name.charAt(2)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-700 text-sm leading-tight">{emp.name}</p>
                        {emp.email && (
                          <p className="text-xs text-slate-400 truncate">{emp.email}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-sm text-slate-600 whitespace-nowrap">{emp.position}</td>
                  <td className="p-3">
                    <Badge>{emp.department}</Badge>
                  </td>
                  <td className="p-3 text-xs text-slate-500 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Phone size={11} />
                      {emp.phone}
                    </div>
                  </td>
                  <td className="p-3 text-xs text-slate-500 whitespace-nowrap">
                    {formatDate(emp.startDate)}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const next = emp.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
                        setEmployees(prev => prev.map(x => x.employeeId === emp.employeeId ? { ...x, status: next } : x));
                        toast.success(`ປ່ຽນສະຖານະເປັນ "${STATUS_LABEL[next]}" ສຳເລັດ`);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all hover:opacity-80 hover:scale-105 ${
                        emp.status === 'ACTIVE'
                          ? 'bg-green-50 text-green-600 hover:bg-green-100'
                          : 'bg-red-50 text-red-500 hover:bg-red-100'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${emp.status === 'ACTIVE' ? 'bg-green-500' : 'bg-red-400'}`} />
                      {STATUS_LABEL[emp.status]}
                    </button>
                  </td>
                  <td className="p-3 sticky right-0 bg-white group-hover:bg-brand-50/50">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={(e) => { e.stopPropagation(); navigate(`/employees/${emp.employeeId}`); }}
                        className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-500 transition-colors"><Eye size={14}/></button>
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(emp); }}
                        className="p-1.5 rounded-lg hover:bg-brand-50 text-slate-400 hover:text-brand-500 transition-colors"><Pencil size={14}/></button>
                      <button onClick={(e) => { e.stopPropagation(); setDeleting(emp); }}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={14}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EmployeeForm
        open={showForm}
        onClose={() => setShowForm(false)}
        employee={editEmployee}
        onSave={(data) => {
          if (editEmployee) {
            setEmployees(prev => prev.map(e =>
              e.employeeId === editEmployee.employeeId ? { ...e, ...data } : e
            ));
          }
        }}
      />

      {/* Delete confirm */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-800">ຢືນຢັນການລົບ</h3>
            <p className="text-sm text-slate-500">
              ທ່ານຕ້ອງການລົບ <span className="font-semibold text-slate-700">{deleting.name}</span> ອອກຈາກລະບົບ?
            </p>
            <div className="flex justify-end gap-3 pt-1">
              <button onClick={() => setDeleting(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                ຍົກເລີກ
              </button>
              <button onClick={() => {
                setEmployees(prev => prev.filter(e => e.employeeId !== deleting.employeeId));
                toast.success('ລົບພະນັກງານສຳເລັດ');
                setDeleting(null);
              }}
                className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600 transition-colors">
                ລົບ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

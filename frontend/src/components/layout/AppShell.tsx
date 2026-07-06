import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { BottomNav } from './BottomNav';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/pos': 'ໜ້າຂາຍ',
  '/inventory': 'ຈັດການສິນຄ້າ',
  '/customers': 'ລູກຄ້າ',
  '/purchases/receive':   'ກວດເຄື່ອງເຂົ້າສາງ',
  '/purchases/suppliers': 'ຜູ້ສະໜອງ',
  '/purchases/history':   'ປະຫວັດນຳເຂົ້າ',
  '/purchases': 'ສ້າງໃບສັ່ງຊື້',
  '/sales': 'ປະຫວັດການຂາຍ',
  '/finance': 'ລາຍຮັບ-ລາຍຈ່າຍ',
  '/barcodes': 'ຈັດການບາໂຄ້ດ',
  '/reports': 'ລາຍງານ',
  '/receivables': 'ໜີ້ຕ້ອງຮັບ',
  '/notifications': 'ແຈ້ງເຕືອນ',
  '/employees': 'ພະນັກງານ',
  '/users': 'ຜູ້ໃຊ້ & ສິດທິ',
  '/settings/notifications': 'ຕັ້ງຄ່າແຈ້ງເຕືອນ',
  '/settings/payment':       'ຕັ້ງຄ່າການຊຳລະ',
  '/settings/stock':         'ຕັ້ງຄ່າສາງ',
  '/settings': 'ຂໍ້ມູນຮ້ານ',
};

export function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const title = Object.entries(pageTitles).find(([k]) =>
    location.pathname.startsWith(k)
  )?.[1] ?? 'Systory Spare Parts POS';

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-60 md:hidden transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar collapsed={false} onToggle={() => setMobileOpen(false)} />
      </div>

      {/* Desktop sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar
          onMenuToggle={() => setMobileOpen(true)}
          title={title}
        />
        <main className="flex-1 overflow-y-auto p-4 pb-20 md:pb-4">
          <Outlet />
        </main>
      </div>

      <BottomNav />
    </div>
  );
}

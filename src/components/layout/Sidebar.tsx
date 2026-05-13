import { Link, useLocation } from "react-router";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  UserCircle,
  Wallet,
  ArrowDownUp,
  Repeat,
  Banknote,
  Receipt,
  Calculator,
  CalendarCheck,
  Tag,
  ChevronDown,
  ChevronRight,
  X,
  Landmark,
  ArrowLeftRight,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentPath: string;
}

interface MenuItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

const menuGroups: MenuGroup[] = [
  {
    label: "ENTIDADES",
    items: [
      { label: "Clientes", path: "/clientes", icon: <Users className="w-4 h-4" /> },
      { label: "Empleados", path: "/empleados", icon: <Briefcase className="w-4 h-4" /> },
      { label: "Socios", path: "/socios", icon: <UserCircle className="w-4 h-4" /> },
      { label: "Cajas", path: "/cajas", icon: <Wallet className="w-4 h-4" /> },
    ],
  },
  {
    label: "OPERACIONES",
    items: [
      { label: "Trans. Clientes", path: "/transacciones-clientes", icon: <ArrowDownUp className="w-4 h-4" /> },
      { label: "Trans. Socios", path: "/transacciones-socios", icon: <Repeat className="w-4 h-4" /> },
      { label: "Mov. de Caja", path: "/movimiento-caja", icon: <ArrowLeftRight className="w-4 h-4" /> },
    ],
  },
  {
    label: "FINANZAS",
    items: [
      { label: "Prestamos", path: "/prestamos", icon: <Banknote className="w-4 h-4" /> },
      { label: "Gastos", path: "/gastos", icon: <Receipt className="w-4 h-4" /> },
      { label: "Cuadre", path: "/cuadre", icon: <Calculator className="w-4 h-4" /> },
      { label: "Cierre", path: "/cierre", icon: <CalendarCheck className="w-4 h-4" /> },
    ],
  },
  {
    label: "CONFIG",
    items: [
      { label: "Tipos de Gasto", path: "/tipos-gasto", icon: <Tag className="w-4 h-4" /> },
    ],
  },
];

export default function Sidebar({ isOpen, onClose, currentPath }: SidebarProps) {
  const [expandedGroups, setExpandedGroups] = useState<string[]>(
    menuGroups.map((g) => g.label)
  );

  const toggleGroup = (label: string) => {
    setExpandedGroups((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 sidebar-gradient text-slate-300 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen flex flex-col",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Landmark className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-sm tracking-wide leading-tight">CONTABILIDAD</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Banca Privada</p>
          </div>
        </Link>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-3">
        <Link
          to="/"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
            currentPath === "/"
              ? "bg-blue-600/20 text-blue-400 border border-blue-500/20"
              : "text-slate-400 hover:text-white hover:bg-slate-700/40"
          )}
        >
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
        {menuGroups.map((group) => (
          <div key={group.label} className="mb-1">
            <button
              onClick={() => toggleGroup(group.label)}
              className="flex items-center justify-between w-full px-3 py-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase hover:text-slate-300 transition-colors"
            >
              {group.label}
              {expandedGroups.includes(group.label) ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronRight className="w-3 h-3" />
              )}
            </button>
            {expandedGroups.includes(group.label) && (
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = currentPath === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200",
                        isActive
                          ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                          : "text-slate-400 hover:text-white hover:bg-slate-700/40"
                      )}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white">
            VG
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">Victor Garcia</p>
            <p className="text-xs text-slate-500">Administrador</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

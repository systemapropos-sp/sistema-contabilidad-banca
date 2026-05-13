import { Menu, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  onMenuClick: () => void;
  userName: string;
  onLogout: () => void;
}

export default function Header({ onMenuClick, userName, onLogout }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-white/80 backdrop-blur-md border-b border-slate-200/60 px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden lg:flex items-center gap-2 text-sm text-slate-500">
          <span className="font-medium text-slate-700">Panel Administrativo</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-400">{userName}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-600 hidden sm:block">
          Hola, <span className="font-semibold text-slate-800">{userName}</span>
        </span>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors border border-red-100 hover:border-red-200"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      </div>
    </header>
  );
}

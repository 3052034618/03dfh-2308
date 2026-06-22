import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Funnel,
  Stethoscope,
  Users,
  AlertTriangle,
  FileDown,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const navItems = [
  { path: '/overview', label: '门店总览', icon: LayoutDashboard },
  { path: '/funnel', label: '项目漏斗', icon: Funnel },
  { path: '/doctors', label: '医生表现', icon: Stethoscope },
  { path: '/customers', label: '客户分层', icon: Users },
  { path: '/risks', label: '风险预警', icon: AlertTriangle },
  { path: '/reports', label: '报表导出', icon: FileDown },
];

const pageTitleMap: Record<string, string> = {
  '/overview': '门店总览',
  '/funnel': '项目漏斗',
  '/doctors': '医生表现',
  '/customers': '客户分层',
  '/risks': '风险预警',
  '/reports': '报表导出',
};

export function Sidebar() {
  const location = useLocation();
  const currentPath = location.pathname;
  const currentUser = useAppStore((s) => s.currentUser);
  const currentTitle = pageTitleMap[currentPath] || '光子嫩肤经营分析';

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-gradient text-white flex flex-col z-50">
      <div className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-rose-gradient flex items-center justify-center shadow-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-serif font-semibold text-base leading-tight">光子嫩肤</h1>
            <p className="text-[11px] text-slate-300/80 mt-0.5">经营分析后台</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-rose-gradient text-white shadow-lg shadow-rose-700/30'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-white' : 'group-hover:text-rose-300'}`} />
              <span>{item.label}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/90" />}
            </NavLink>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-rose-gradient flex items-center justify-center font-semibold text-sm shadow">
            {currentUser.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{currentUser.name}</p>
            <p className="text-[11px] text-slate-400 truncate">
              {currentUser.role === 'regional_manager' ? '区域经理' : '门店院长'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function getPageTitle(path: string) {
  return pageTitleMap[path] || '';
}

import { useLocation } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Calendar,
  Building2,
  Bell,
  Search,
} from 'lucide-react';
import { getPageTitle } from './Sidebar';
import { useAppStore } from '../../store/useAppStore';
import { storeKPIList } from '../../data/mockData';
import { useState } from 'react';

export function Header() {
  const location = useLocation();
  const pathname = location.pathname;
  const pageTitle = getPageTitle(pathname);
  const dateRange = useAppStore((s) => s.dateRange);
  const selectedStores = useAppStore((s) => s.selectedStores);
  const setSelectedStores = useAppStore((s) => s.setSelectedStores);
  const [storeDropdownOpen, setStoreDropdownOpen] = useState(false);

  const toggleStore = (storeId: string) => {
    const store = storeKPIList.find((s) => s.storeId === storeId);
    if (!store) return;
    if (selectedStores.some((s) => s.storeId === storeId)) {
      setSelectedStores(selectedStores.filter((s) => s.storeId !== storeId));
    } else {
      setSelectedStores([...selectedStores, store]);
    }
  };

  const selectAllStores = () => {
    if (selectedStores.length === storeKPIList.length) {
      setSelectedStores([]);
    } else {
      setSelectedStores(storeKPIList);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-100">
      <div className="h-16 px-8 flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm">
          <Home className="w-4 h-4 text-slate-400" />
          <ChevronRight className="w-4 h-4 text-slate-300" />
          <span className="text-slate-500">经营分析</span>
          <ChevronRight className="w-4 h-4 text-slate-300" />
          <span className="font-semibold text-slate-800 font-serif">{pageTitle}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="搜索客户/医生/门店..."
              className="w-64 pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-transparent text-sm
                       focus:bg-white focus:border-rose-200 focus:outline-none transition-all"
            />
          </div>

          <div className="relative">
            <button
              onClick={() => setStoreDropdownOpen(!storeDropdownOpen)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all text-sm"
            >
              <Building2 className="w-4 h-4 text-rose-500" />
              <span className="text-slate-700 font-medium">
                {selectedStores.length === 0
                  ? '全部门店'
                  : selectedStores.length === storeKPIList.length
                  ? '全部门店'
                  : `已选 ${selectedStores.length} 家`}
              </span>
              <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${storeDropdownOpen ? 'rotate-90' : ''}`} />
            </button>

            {storeDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-card-hover border border-slate-100 py-2 z-50 animate-fade-in-up">
                <button
                  onClick={selectAllStores}
                  className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 flex items-center justify-between border-b border-slate-50"
                >
                  <span className="font-medium text-slate-700">选择全部门店</span>
                  <span className={`w-4 h-4 rounded border-2 flex items-center justify-center ${selectedStores.length === storeKPIList.length ? 'bg-rose-gradient border-transparent' : 'border-slate-300'}`}>
                    {selectedStores.length === storeKPIList.length && <span className="text-white text-[10px]">✓</span>}
                  </span>
                </button>
                <div className="max-h-80 overflow-y-auto">
                  {storeKPIList.map((store) => {
                    const checked = selectedStores.some((s) => s.storeId === store.storeId);
                    return (
                      <button
                        key={store.storeId}
                        onClick={() => toggleStore(store.storeId)}
                        className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-medium text-slate-700">{store.storeName}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{store.city}</div>
                        </div>
                        <span className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${checked ? 'bg-rose-gradient border-transparent' : 'border-slate-300'}`}>
                          {checked && <span className="text-white text-[10px]">✓</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 text-sm">
            <Calendar className="w-4 h-4 text-rose-500" />
            <span className="font-medium text-slate-700 font-mono">{dateRange.start}</span>
            <span className="text-slate-300">~</span>
            <span className="font-medium text-slate-700 font-mono">{dateRange.end}</span>
          </div>

          <button className="relative p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all">
            <Bell className="w-5 h-5 text-slate-600" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full animate-pulse-soft" />
          </button>
        </div>
      </div>
    </header>
  );
}

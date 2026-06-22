import { create } from 'zustand';
import type { FilterState, CurrentUser, StoreKPI, StoreComparisonRow, WeeklyReport } from '../types';
import { storeComparisonData, generateWeeklyReport } from '../data/mockData';

interface AppStore extends FilterState {
  currentUser: CurrentUser;
  storeComparisonRows: StoreComparisonRow[];
  weeklyReport: WeeklyReport;
  setSelectedStores: (stores: StoreKPI[]) => void;
  setDateRange: (start: string, end: string) => void;
  setTimeGranularity: (g: FilterState['timeGranularity']) => void;
  setPackageType: (t: FilterState['packageType']) => void;
  setRiskLevel: (l: FilterState['riskLevel']) => void;
  setRiskResolved: (r: FilterState['riskResolved']) => void;
}

const today = new Date();
const ninetyDaysAgo = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);

const formatDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const useAppStore = create<AppStore>((set) => ({
  currentUser: {
    name: '王雅琴',
    role: 'regional_manager',
    avatar: 'WY',
  },
  storeComparisonRows: storeComparisonData,
  weeklyReport: generateWeeklyReport('上海静安旗舰院'),
  selectedStoreIds: [],
  selectedStores: [],
  dateRange: {
    start: formatDate(ninetyDaysAgo),
    end: formatDate(today),
  },
  timeGranularity: 'week',
  packageType: 'all',
  riskLevel: 'all',
  riskResolved: 'unresolved',

  setSelectedStores: (stores) =>
    set({ selectedStores: stores, selectedStoreIds: stores.map((s) => s.storeId) }),
  setDateRange: (start, end) => set({ dateRange: { start, end } }),
  setTimeGranularity: (g) => set({ timeGranularity: g }),
  setPackageType: (t) => set({ packageType: t }),
  setRiskLevel: (l) => set({ riskLevel: l }),
  setRiskResolved: (r) => set({ riskResolved: r }),
}));

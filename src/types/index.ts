export interface StoreKPI {
  storeId: string;
  storeName: string;
  city: string;
  consultationCount: number;
  dealCount: number;
  startRate: number;
  completeRate: number;
  avgPrice: number;
  renewRate: number;
  lastPeriod: {
    consultation: number;
    deal: number;
    start: number;
    complete: number;
    avgPrice: number;
    renew: number;
  };
}

export interface TrendPoint {
  date: string;
  consultationCount: number;
  dealCount: number;
  startRate: number;
  completeRate: number;
  revenue: number;
}

export interface PackageType {
  type: 'single' | 'triple' | 'quintuple' | 'combo';
  name: string;
  salesCount: number;
  revenue: number;
  avgPrice: number;
  startCount: number;
  completeCount: number;
}

export interface FunnelStage {
  name: string;
  value: number;
  conversion?: number;
}

export interface AppointmentAbnormal {
  id: string;
  customerName: string;
  phone: string;
  storeName: string;
  packageName: string;
  originalDate: string;
  type: 'missed' | 'rescheduled' | 'overdue';
  advisorName: string;
  followStatus: 'pending' | 'contacted' | 'resolved';
}

export interface DoctorMetric {
  doctorId: string;
  doctorName: string;
  title: string;
  avatar: string;
  storeName: string;
  planCount: number;
  avgSatisfaction: number;
  abnormalRate: number;
  compositeScore: number;
  satisfactionTrend: { month: string; score: number }[];
  abnormalBreakdown: { name: string; count: number }[];
}

export interface AdvisorMetric {
  advisorId: string;
  advisorName: string;
  storeName: string;
  followCompleteRate: number;
  renewCount: number;
  renewAmount: number;
  churnCount: number;
  churnReasons: { reason: string; count: number }[];
}

export interface CustomerSegment {
  id: string;
  segment: 'new' | 'returning';
  skinType: 'normal' | 'sensitive';
  demand: 'spot' | 'whiten' | 'antiage' | 'other';
  name: string;
  phone: string;
  storeName: string;
  totalVisits: number;
  totalSpent: number;
  lastVisit: string;
  nextTreatment?: string;
}

export interface SegmentStats {
  name: string;
  count: number;
  revenue: number;
  avgVisits: number;
  avgSpent: number;
}

export type RiskType = 'interval' | 'complaint' | 'photo_missing' | 'overdue';
export type RiskLevel = 'high' | 'medium' | 'low';

export interface RiskItem {
  riskId: string;
  type: RiskType;
  level: RiskLevel;
  customerName: string;
  storeName: string;
  description: string;
  date: string;
  resolved: boolean;
  handler?: string;
}

export interface WeeklyReport {
  period: string;
  generatedAt: string;
  storeName: string;
  staffEfficiency: {
    name: string;
    role: string;
    scheduledHours: number;
    actualHours: number;
    efficiency: number;
  }[];
  equipmentUsage: {
    name: string;
    totalHours: number;
    usedHours: number;
    utilization: number;
  }[];
  problems: string[];
  suggestions: string[];
  highlights: string[];
}

export interface StoreComparisonRow {
  storeName: string;
  city: string;
  consultationCount: number;
  dealCount: number;
  dealRate: number;
  startRate: number;
  completeRate: number;
  avgPrice: number;
  revenue: number;
  renewRate: number;
  customerSatisfaction: number;
}

export type UserRole = 'regional_manager' | 'store_director';

export interface CurrentUser {
  name: string;
  role: UserRole;
  storeId?: string;
  storeName?: string;
  avatar: string;
}

export interface FilterState {
  selectedStoreIds: string[];
  selectedStores: StoreKPI[];
  dateRange: {
    start: string;
    end: string;
  };
  timeGranularity: 'day' | 'week' | 'month';
  packageType: PackageType['type'] | 'all';
  riskLevel: RiskLevel | 'all';
  riskResolved: 'all' | 'resolved' | 'unresolved';
}

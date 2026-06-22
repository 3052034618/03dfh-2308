import type {
  StoreKPI,
  TrendPoint,
  PackageType,
  FunnelStage,
  AppointmentAbnormal,
  DoctorMetric,
  AdvisorMetric,
  CustomerSegment,
  SegmentStats,
  RiskItem,
  WeeklyReport,
  StoreComparisonRow,
} from '../types';

export const storeKPIList: StoreKPI[] = [
  {
    storeId: 's001',
    storeName: '上海静安旗舰院',
    city: '上海',
    consultationCount: 1286,
    dealCount: 842,
    startRate: 0.783,
    completeRate: 0.912,
    avgPrice: 3680,
    renewRate: 0.624,
    lastPeriod: {
      consultation: 1152,
      deal: 728,
      start: 0.756,
      complete: 0.895,
      avgPrice: 3520,
      renew: 0.582,
    },
  },
  {
    storeId: 's002',
    storeName: '北京朝阳旗舰店',
    city: '北京',
    consultationCount: 1158,
    dealCount: 736,
    startRate: 0.741,
    completeRate: 0.887,
    avgPrice: 3820,
    renewRate: 0.598,
    lastPeriod: {
      consultation: 1088,
      deal: 672,
      start: 0.728,
      complete: 0.872,
      avgPrice: 3680,
      renew: 0.565,
    },
  },
  {
    storeId: 's003',
    storeName: '广州天河中心店',
    city: '广州',
    consultationCount: 924,
    dealCount: 612,
    startRate: 0.802,
    completeRate: 0.934,
    avgPrice: 3420,
    renewRate: 0.652,
    lastPeriod: {
      consultation: 880,
      deal: 568,
      start: 0.782,
      complete: 0.912,
      avgPrice: 3350,
      renew: 0.628,
    },
  },
  {
    storeId: 's004',
    storeName: '深圳南山精品店',
    city: '深圳',
    consultationCount: 862,
    dealCount: 548,
    startRate: 0.724,
    completeRate: 0.876,
    avgPrice: 3980,
    renewRate: 0.572,
    lastPeriod: {
      consultation: 820,
      deal: 512,
      start: 0.708,
      complete: 0.862,
      avgPrice: 3850,
      renew: 0.548,
    },
  },
  {
    storeId: 's005',
    storeName: '成都高新形象店',
    city: '成都',
    consultationCount: 712,
    dealCount: 486,
    startRate: 0.765,
    completeRate: 0.898,
    avgPrice: 3250,
    renewRate: 0.605,
    lastPeriod: {
      consultation: 656,
      deal: 432,
      start: 0.742,
      complete: 0.882,
      avgPrice: 3180,
      renew: 0.578,
    },
  },
  {
    storeId: 's006',
    storeName: '杭州西湖高端店',
    city: '杭州',
    consultationCount: 688,
    dealCount: 462,
    startRate: 0.778,
    completeRate: 0.906,
    avgPrice: 3580,
    renewRate: 0.638,
    lastPeriod: {
      consultation: 624,
      deal: 408,
      start: 0.756,
      complete: 0.888,
      avgPrice: 3420,
      renew: 0.602,
    },
  },
];

export function generateTrendData(granularity: 'day' | 'week' | 'month'): TrendPoint[] {
  const points: TrendPoint[] = [];
  const count = granularity === 'day' ? 90 : granularity === 'week' ? 13 : 3;
  const base = {
    consultation: 180,
    deal: 118,
    startRate: 0.76,
    completeRate: 0.9,
    revenue: 420000,
  };

  for (let i = 0; i < count; i++) {
    const wave = Math.sin(i * 0.5) * 0.15 + 1;
    const trend = 1 + i * 0.008;
    points.push({
      date: `第${i + 1}${granularity === 'day' ? '天' : granularity === 'week' ? '周' : '月'}`,
      consultationCount: Math.round(base.consultation * wave * trend + (Math.random() - 0.5) * 20),
      dealCount: Math.round(base.deal * wave * trend + (Math.random() - 0.5) * 15),
      startRate: Math.min(0.92, Math.max(0.65, base.startRate * wave + (Math.random() - 0.5) * 0.05)),
      completeRate: Math.min(0.97, Math.max(0.82, base.completeRate * wave + (Math.random() - 0.5) * 0.03)),
      revenue: Math.round(base.revenue * wave * trend + (Math.random() - 0.5) * 50000),
    });
  }
  return points;
}

export const packageList: PackageType[] = [
  {
    type: 'single',
    name: '单次体验',
    salesCount: 1284,
    revenue: 1856000,
    avgPrice: 1445,
    startCount: 1120,
    completeCount: 1058,
  },
  {
    type: 'triple',
    name: '三次疗程卡',
    salesCount: 856,
    revenue: 3586000,
    avgPrice: 4189,
    startCount: 768,
    completeCount: 642,
  },
  {
    type: 'quintuple',
    name: '五次疗程卡',
    salesCount: 624,
    revenue: 4868000,
    avgPrice: 7801,
    startCount: 542,
    completeCount: 388,
  },
  {
    type: 'combo',
    name: '联合项目（水光+光子）',
    salesCount: 312,
    revenue: 3156000,
    avgPrice: 10115,
    startCount: 278,
    completeCount: 196,
  },
];

export const funnelStages: FunnelStage[] = [
  { name: '到店咨询', value: 5630 },
  { name: '方案确认', value: 4286, conversion: 0.761 },
  { name: '预约排期', value: 3852, conversion: 0.899 },
  { name: '首次治疗', value: 3542, conversion: 0.919 },
  { name: '疗程完成', value: 2986, conversion: 0.843 },
];

export const appointmentAbnormalList: AppointmentAbnormal[] = [
  { id: 'a1', customerName: '林婉清', phone: '138****6821', storeName: '上海静安旗舰院', packageName: '五次疗程卡', originalDate: '2026-06-18', type: 'missed', advisorName: '陈思雨', followStatus: 'pending' },
  { id: 'a2', customerName: '张梦瑶', phone: '139****2458', storeName: '北京朝阳旗舰店', packageName: '三次疗程卡', originalDate: '2026-06-15', type: 'rescheduled', advisorName: '刘雅芳', followStatus: 'contacted' },
  { id: 'a3', customerName: '王若彤', phone: '137****9632', storeName: '广州天河中心店', packageName: '单次体验', originalDate: '2026-06-10', type: 'overdue', advisorName: '黄诗琪', followStatus: 'pending' },
  { id: 'a4', customerName: '陈思怡', phone: '135****8741', storeName: '深圳南山精品店', packageName: '联合项目', originalDate: '2026-06-17', type: 'missed', advisorName: '周晓彤', followStatus: 'resolved' },
  { id: 'a5', customerName: '赵雅婷', phone: '136****3258', storeName: '成都高新形象店', packageName: '五次疗程卡', originalDate: '2026-06-12', type: 'rescheduled', advisorName: '吴佳怡', followStatus: 'contacted' },
  { id: 'a6', customerName: '孙雨桐', phone: '138****7412', storeName: '杭州西湖高端店', packageName: '三次疗程卡', originalDate: '2026-06-08', type: 'overdue', advisorName: '郑雪梅', followStatus: 'pending' },
  { id: 'a7', customerName: '李诗涵', phone: '139****5687', storeName: '上海静安旗舰院', packageName: '单次体验', originalDate: '2026-06-19', type: 'missed', advisorName: '陈思雨', followStatus: 'contacted' },
  { id: 'a8', customerName: '周晓薇', phone: '137****2589', storeName: '北京朝阳旗舰店', packageName: '联合项目', originalDate: '2026-06-14', type: 'overdue', advisorName: '刘雅芳', followStatus: 'pending' },
  { id: 'a9', customerName: '吴心怡', phone: '135****3647', storeName: '广州天河中心店', packageName: '五次疗程卡', originalDate: '2026-06-16', type: 'rescheduled', advisorName: '黄诗琪', followStatus: 'resolved' },
  { id: 'a10', customerName: '郑梓萱', phone: '136****9512', storeName: '深圳南山精品店', packageName: '三次疗程卡', originalDate: '2026-06-11', type: 'overdue', advisorName: '周晓彤', followStatus: 'pending' },
  { id: 'a11', customerName: '黄乐怡', phone: '138****8523', storeName: '成都高新形象店', packageName: '单次体验', originalDate: '2026-06-18', type: 'missed', advisorName: '吴佳怡', followStatus: 'contacted' },
  { id: 'a12', customerName: '刘沐晴', phone: '139****1478', storeName: '杭州西湖高端店', packageName: '联合项目', originalDate: '2026-06-13', type: 'rescheduled', advisorName: '郑雪梅', followStatus: 'contacted' },
];

export const doctorList: DoctorMetric[] = [
  {
    doctorId: 'd001',
    doctorName: '林清菡',
    title: '主任医师',
    avatar: 'LQ',
    storeName: '上海静安旗舰院',
    planCount: 186,
    avgSatisfaction: 4.92,
    abnormalRate: 0.016,
    compositeScore: 96.8,
    satisfactionTrend: [
      { month: '1月', score: 4.85 }, { month: '2月', score: 4.88 }, { month: '3月', score: 4.9 },
      { month: '4月', score: 4.91 }, { month: '5月', score: 4.93 }, { month: '6月', score: 4.92 },
    ],
    abnormalBreakdown: [
      { name: '术后红肿', count: 1 }, { name: '效果不满意', count: 1 }, { name: '其他', count: 1 },
    ],
  },
  {
    doctorId: 'd002',
    doctorName: '苏雅琴',
    title: '副主任医师',
    avatar: 'SY',
    storeName: '北京朝阳旗舰店',
    planCount: 172,
    avgSatisfaction: 4.88,
    abnormalRate: 0.023,
    compositeScore: 95.2,
    satisfactionTrend: [
      { month: '1月', score: 4.8 }, { month: '2月', score: 4.82 }, { month: '3月', score: 4.85 },
      { month: '4月', score: 4.87 }, { month: '5月', score: 4.89 }, { month: '6月', score: 4.88 },
    ],
    abnormalBreakdown: [
      { name: '术后红肿', count: 2 }, { name: '效果不满意', count: 1 }, { name: '色素沉着', count: 1 },
    ],
  },
  {
    doctorId: 'd003',
    doctorName: '谢婉如',
    title: '主治医师',
    avatar: 'XW',
    storeName: '广州天河中心店',
    planCount: 164,
    avgSatisfaction: 4.85,
    abnormalRate: 0.024,
    compositeScore: 94.6,
    satisfactionTrend: [
      { month: '1月', score: 4.78 }, { month: '2月', score: 4.8 }, { month: '3月', score: 4.83 },
      { month: '4月', score: 4.85 }, { month: '5月', score: 4.86 }, { month: '6月', score: 4.85 },
    ],
    abnormalBreakdown: [
      { name: '术后红肿', count: 1 }, { name: '疼痛不适', count: 2 }, { name: '其他', count: 1 },
    ],
  },
  {
    doctorId: 'd004',
    doctorName: '许诗琳',
    title: '主治医师',
    avatar: 'XS',
    storeName: '深圳南山精品店',
    planCount: 152,
    avgSatisfaction: 4.81,
    abnormalRate: 0.033,
    compositeScore: 92.8,
    satisfactionTrend: [
      { month: '1月', score: 4.72 }, { month: '2月', score: 4.75 }, { month: '3月', score: 4.78 },
      { month: '4月', score: 4.8 }, { month: '5月', score: 4.82 }, { month: '6月', score: 4.81 },
    ],
    abnormalBreakdown: [
      { name: '效果不满意', count: 2 }, { name: '术后红肿', count: 2 }, { name: '干燥脱屑', count: 1 },
    ],
  },
  {
    doctorId: 'd005',
    doctorName: '何美玲',
    title: '副主任医师',
    avatar: 'HM',
    storeName: '成都高新形象店',
    planCount: 138,
    avgSatisfaction: 4.79,
    abnormalRate: 0.036,
    compositeScore: 91.5,
    satisfactionTrend: [
      { month: '1月', score: 4.7 }, { month: '2月', score: 4.72 }, { month: '3月', score: 4.75 },
      { month: '4月', score: 4.77 }, { month: '5月', score: 4.8 }, { month: '6月', score: 4.79 },
    ],
    abnormalBreakdown: [
      { name: '术后红肿', count: 2 }, { name: '效果不满意', count: 2 }, { name: '色素沉着', count: 1 },
    ],
  },
  {
    doctorId: 'd006',
    doctorName: '蔡雅芳',
    title: '主治医师',
    avatar: 'CY',
    storeName: '杭州西湖高端店',
    planCount: 128,
    avgSatisfaction: 4.76,
    abnormalRate: 0.047,
    compositeScore: 89.3,
    satisfactionTrend: [
      { month: '1月', score: 4.68 }, { month: '2月', score: 4.7 }, { month: '3月', score: 4.72 },
      { month: '4月', score: 4.74 }, { month: '5月', score: 4.77 }, { month: '6月', score: 4.76 },
    ],
    abnormalBreakdown: [
      { name: '效果不满意', count: 3 }, { name: '术后红肿', count: 1 }, { name: '疼痛不适', count: 2 },
    ],
  },
];

export const advisorList: AdvisorMetric[] = [
  {
    advisorId: 'ad001',
    advisorName: '陈思雨',
    storeName: '上海静安旗舰院',
    followCompleteRate: 0.952,
    renewCount: 86,
    renewAmount: 452600,
    churnCount: 12,
    churnReasons: [
      { reason: '效果不明显', count: 4 }, { reason: '价格偏高', count: 3 }, { reason: '服务体验', count: 2 }, { reason: '搬迁/距离', count: 2 }, { reason: '其他', count: 1 },
    ],
  },
  {
    advisorId: 'ad002',
    advisorName: '刘雅芳',
    storeName: '北京朝阳旗舰店',
    followCompleteRate: 0.928,
    renewCount: 72,
    renewAmount: 386800,
    churnCount: 16,
    churnReasons: [
      { reason: '效果不明显', count: 5 }, { reason: '价格偏高', count: 4 }, { reason: '服务体验', count: 3 }, { reason: '搬迁/距离', count: 2 }, { reason: '其他', count: 2 },
    ],
  },
  {
    advisorId: 'ad003',
    advisorName: '黄诗琪',
    storeName: '广州天河中心店',
    followCompleteRate: 0.965,
    renewCount: 68,
    renewAmount: 358400,
    churnCount: 10,
    churnReasons: [
      { reason: '效果不明显', count: 3 }, { reason: '价格偏高', count: 3 }, { reason: '服务体验', count: 1 }, { reason: '搬迁/距离', count: 2 }, { reason: '其他', count: 1 },
    ],
  },
  {
    advisorId: 'ad004',
    advisorName: '周晓彤',
    storeName: '深圳南山精品店',
    followCompleteRate: 0.912,
    renewCount: 58,
    renewAmount: 326800,
    churnCount: 18,
    churnReasons: [
      { reason: '效果不明显', count: 6 }, { reason: '价格偏高', count: 4 }, { reason: '服务体验', count: 4 }, { reason: '搬迁/距离', count: 2 }, { reason: '其他', count: 2 },
    ],
  },
  {
    advisorId: 'ad005',
    advisorName: '吴佳怡',
    storeName: '成都高新形象店',
    followCompleteRate: 0.936,
    renewCount: 52,
    renewAmount: 268600,
    churnCount: 14,
    churnReasons: [
      { reason: '效果不明显', count: 4 }, { reason: '价格偏高', count: 3 }, { reason: '服务体验', count: 3 }, { reason: '搬迁/距离', count: 3 }, { reason: '其他', count: 1 },
    ],
  },
  {
    advisorId: 'ad006',
    advisorName: '郑雪梅',
    storeName: '杭州西湖高端店',
    followCompleteRate: 0.944,
    renewCount: 48,
    renewAmount: 285400,
    churnCount: 11,
    churnReasons: [
      { reason: '效果不明显', count: 3 }, { reason: '价格偏高', count: 2 }, { reason: '服务体验', count: 2 }, { reason: '搬迁/距离', count: 3 }, { reason: '其他', count: 1 },
    ],
  },
];

const firstNames = ['林', '张', '王', '陈', '赵', '孙', '李', '周', '吴', '郑', '黄', '刘', '许', '何', '谢', '蔡', '苏', '杨', '朱', '马'];
const lastNames = ['婉清', '梦瑶', '若彤', '思怡', '雅婷', '雨桐', '诗涵', '晓薇', '心怡', '梓萱', '乐怡', '沐晴', '紫涵', '佳颖', '馨予', '悦然', '安琪', '可馨', '婧琪', '语嫣'];
const stores = ['上海静安旗舰院', '北京朝阳旗舰店', '广州天河中心店', '深圳南山精品店', '成都高新形象店', '杭州西湖高端店'];

function seededRandom(seed: number) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function generatePhone(seed: number) {
  const r = seededRandom(seed * 7);
  const n = Math.floor(r * 10000).toString().padStart(4, '0');
  return `138****${n}`;
}

export const customerList: CustomerSegment[] = Array.from({ length: 80 }, (_, i) => {
  const r = seededRandom(i + 1);
  const r2 = seededRandom(i * 3 + 1);
  const r3 = seededRandom(i * 5 + 2);
  const segment = r < 0.42 ? 'new' : 'returning';
  const skinType = r2 < 0.35 ? 'sensitive' : 'normal';
  const demands: CustomerSegment['demand'][] = ['spot', 'whiten', 'antiage', 'other'];
  const demandIdx = Math.floor(r3 * 4);
  const totalVisits = segment === 'new' ? Math.floor(r * 3) + 1 : Math.floor(r * 8) + 3;
  const avgSpent = [1445, 4189, 7801, 10115][Math.floor(r2 * 4)];
  const lastVisitDate = new Date(Date.now() - Math.floor(r * 60) * 86400000);
  const nextTreatmentDate = r2 > 0.3
    ? new Date(lastVisitDate.getTime() + (21 + Math.floor(r3 * 14)) * 86400000)
    : undefined;

  return {
    id: `c${String(i + 1).padStart(4, '0')}`,
    segment,
    skinType,
    demand: demands[demandIdx],
    name: `${firstNames[Math.floor(r * 20)]}${lastNames[Math.floor(r2 * 20)]}`,
    phone: generatePhone(i + 1),
    storeName: stores[Math.floor(r3 * 6)],
    totalVisits,
    totalSpent: totalVisits * avgSpent,
    lastVisit: `${lastVisitDate.getMonth() + 1}/${lastVisitDate.getDate()}`,
    nextTreatment: nextTreatmentDate
      ? `${nextTreatmentDate.getMonth() + 1}/${nextTreatmentDate.getDate()}`
      : undefined,
  };
});

export const segmentByNewReturn: SegmentStats[] = [
  { name: '新客', count: 1426, revenue: 5868000, avgVisits: 1.8, avgSpent: 4115 },
  { name: '老客', count: 1952, revenue: 10598000, avgVisits: 5.2, avgSpent: 5429 },
];

export const segmentBySkin: SegmentStats[] = [
  { name: '敏感肌', count: 1182, revenue: 5426000, avgVisits: 4.1, avgSpent: 4591 },
  { name: '普通肌', count: 2196, revenue: 11040000, avgVisits: 3.8, avgSpent: 5027 },
];

export const segmentByDemand: SegmentStats[] = [
  { name: '祛斑诉求', count: 1268, revenue: 6852000, avgVisits: 4.8, avgSpent: 5404 },
  { name: '美白提亮', count: 986, revenue: 4326000, avgVisits: 3.5, avgSpent: 4387 },
  { name: '抗衰紧致', count: 724, revenue: 3682000, avgVisits: 4.2, avgSpent: 5086 },
  { name: '其他需求', count: 400, revenue: 1606000, avgVisits: 2.8, avgSpent: 4015 },
];

export const riskList: RiskItem[] = [
  { riskId: 'r1', type: 'complaint', level: 'high', customerName: '林婉清', storeName: '上海静安旗舰院', description: '术后3天出现严重红肿伴有刺痛感，已到店投诉', date: '2026-06-20', resolved: false },
  { riskId: 'r2', type: 'interval', level: 'high', customerName: '张梦瑶', storeName: '北京朝阳旗舰店', description: '距上次治疗已85天，超过建议间隔上限60天', date: '2026-06-19', resolved: false },
  { riskId: 'r3', type: 'photo_missing', level: 'high', customerName: '王若彤', storeName: '广州天河中心店', description: '五次疗程卡已完成3次，但仅上传1次术前术后对比照', date: '2026-06-18', resolved: false, handler: '黄诗琪' },
  { riskId: 'r4', type: 'overdue', level: 'medium', customerName: '陈思怡', storeName: '深圳南山精品店', description: '预约治疗超期14天未到店，顾问联系2次未接通', date: '2026-06-17', resolved: false },
  { riskId: 'r5', type: 'complaint', level: 'medium', customerName: '赵雅婷', storeName: '成都高新形象店', description: '祛斑2次后效果不明显，对疗程方案提出质疑', date: '2026-06-16', resolved: false, handler: '吴佳怡' },
  { riskId: 'r6', type: 'interval', level: 'medium', customerName: '孙雨桐', storeName: '杭州西湖高端店', description: '距上次治疗52天，建议本周内跟进预约下次治疗', date: '2026-06-15', resolved: false },
  { riskId: 'r7', type: 'photo_missing', level: 'medium', customerName: '李诗涵', storeName: '上海静安旗舰院', description: '三次卡治疗全部完成，但缺失第2次术后照片', date: '2026-06-14', resolved: true, handler: '陈思雨' },
  { riskId: 'r8', type: 'overdue', level: 'low', customerName: '周晓薇', storeName: '北京朝阳旗舰店', description: '预约超期7天，已联系客户称出差调整时间', date: '2026-06-13', resolved: false },
  { riskId: 'r9', type: 'complaint', level: 'low', customerName: '吴心怡', storeName: '广州天河中心店', description: '反馈术后皮肤干燥，建议加强术后护理指导', date: '2026-06-12', resolved: true, handler: '黄诗琪' },
  { riskId: 'r10', type: 'interval', level: 'low', customerName: '郑梓萱', storeName: '深圳南山精品店', description: '距上次治疗42天，需提醒客户按疗程周期治疗', date: '2026-06-11', resolved: false },
  { riskId: 'r11', type: 'photo_missing', level: 'low', customerName: '黄乐怡', storeName: '成都高新形象店', description: '首次治疗照片缺失，需联系客户补充', date: '2026-06-10', resolved: false },
  { riskId: 'r12', type: 'overdue', level: 'medium', customerName: '刘沐晴', storeName: '杭州西湖高端店', description: '联合项目水光+光子超期10天未完成', date: '2026-06-09', resolved: false, handler: '郑雪梅' },
];

export function generateWeeklyReport(storeName: string): WeeklyReport {
  const start = new Date(Date.now() - 7 * 86400000);
  const end = new Date();
  const fmt = (d: Date) => `${d.getMonth() + 1}月${d.getDate()}日`;
  return {
    period: `${fmt(start)} - ${fmt(end)}`,
    generatedAt: new Date().toLocaleString('zh-CN'),
    storeName,
    staffEfficiency: [
      { name: '林清菡', role: '主任医师', scheduledHours: 40, actualHours: 38.5, efficiency: 0.96 },
      { name: '苏雅琴', role: '副主任医师', scheduledHours: 40, actualHours: 37, efficiency: 0.93 },
      { name: '谢婉如', role: '主治医师', scheduledHours: 40, actualHours: 39, efficiency: 0.98 },
      { name: '陈思雨', role: '美容顾问', scheduledHours: 44, actualHours: 42, efficiency: 0.95 },
      { name: '刘雅芳', role: '美容顾问', scheduledHours: 44, actualHours: 40.5, efficiency: 0.92 },
    ],
    equipmentUsage: [
      { name: 'M22王者之冠 A机', totalHours: 66, usedHours: 52, utilization: 0.788 },
      { name: 'M22王者之冠 B机', totalHours: 66, usedHours: 46, utilization: 0.697 },
      { name: 'BB光 嫩肤仪', totalHours: 66, usedHours: 38, utilization: 0.576 },
      { name: 'DPL 精准光', totalHours: 66, usedHours: 28, utilization: 0.424 },
    ],
    highlights: [
      '本周续卡率63.2%，环比提升4.8个百分点，创近三个月新高',
      '敏感肌专项疗程成交42单，较上周增加18单，推广效果显著',
      'M22 A机仪器利用率达到78.8%，排班效率优秀',
    ],
    problems: [
      '周六下午预约集中，出现3位客户等待超过40分钟',
      'DPL精准光仪器利用率仅42.4%，存在资源闲置',
      '本周术后投诉2起，高于上月平均水平（0.8起/周）',
    ],
    suggestions: [
      '建议周末时段增加1名机动护士，缓解高峰压力',
      '针对DPL仪器设计专属促销方案，提升使用率',
      '组织医生进行异常案例复盘培训，降低投诉率',
    ],
  };
}

export const storeComparisonData: StoreComparisonRow[] = storeKPIList.map((s) => ({
  storeName: s.storeName,
  city: s.city,
  consultationCount: s.consultationCount,
  dealCount: s.dealCount,
  dealRate: s.dealCount / s.consultationCount,
  startRate: s.startRate,
  completeRate: s.completeRate,
  avgPrice: s.avgPrice,
  revenue: s.dealCount * s.avgPrice,
  renewRate: s.renewRate,
  customerSatisfaction: 4.6 + Math.random() * 0.35,
}));

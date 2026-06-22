import { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { PageHeader, SectionCard, DataTable } from '../components/ui/DashboardComponents';
import { segmentByNewReturn, segmentBySkin, segmentByDemand, customerList, advisorList } from '../data/mockData';
import type { CustomerSegment } from '../types';

type FilterKey = 'all' | 'new' | 'returning' | 'sensitive' | 'spot';

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'new', label: '新客' },
  { key: 'returning', label: '老客' },
  { key: 'sensitive', label: '敏感肌' },
  { key: 'spot', label: '祛斑' },
];

const ROSE_COLORS = ['#E8B4B8', '#D99A9F', '#C98B8F', '#A86D71', '#8A575A'];
const DEMAND_COLORS = ['#C98B8F', '#D99A9F', '#E8B4B8', '#F3D1D3'];

function maskName(name: string) {
  if (!name || name.length <= 1) return name;
  return name[0] + '*'.repeat(Math.max(1, name.length - 1));
}

export default function Customers() {
  const [filter, setFilter] = useState<FilterKey>('all');

  const filteredCustomers = useMemo(() => {
    return customerList.filter((c: CustomerSegment) => {
      if (filter === 'all') return true;
      if (filter === 'new') return c.segment === 'new';
      if (filter === 'returning') return c.segment === 'returning';
      if (filter === 'sensitive') return c.skinType === 'sensitive';
      if (filter === 'spot') return c.demand === 'spot';
      return true;
    });
  }, [filter]);

  const churnAggregated = useMemo(() => {
  const map: Record<string, number> = {};
  advisorList.forEach((a) =>
    a.churnReasons.forEach((r) => {
      map[r.reason] = (map[r.reason] || 0) + r.count;
    })
  );
  return Object.entries(map).map(([name, value]) => ({ name, value }));
}, []);

  const newReturnOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0, textStyle: { fontSize: 12, color: '#64748B' } },
    color: ['#C98B8F', '#E8B4B8'],
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      center: ['50%', '45%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold', formatter: '{b}\n{d}%' } },
      data: segmentByNewReturn.map((s) => ({ name: s.name, value: s.count })),
    }],
  };

  const skinOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0, textStyle: { fontSize: 12, color: '#64748B' } },
    color: ROSE_COLORS,
    series: [{
      type: 'pie',
      radius: ['20%', '70%'],
      center: ['50%', '45%'],
      roseType: 'area',
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
      data: segmentBySkin.map((s) => ({ name: s.name, value: s.count })),
    }],
  };

  const demandOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 40, right: 20, top: 20, bottom: 40 },
    xAxis: {
      type: 'category',
      data: segmentByDemand.map((s) => s.name),
      axisLabel: { color: '#64748B', fontSize: 11 },
      axisLine: { lineStyle: { color: '#E2E8F0' } },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#94A3B8', fontSize: 11 },
      splitLine: { lineStyle: { color: '#F1F5F9' } },
    },
    series: [{
      type: 'bar',
      barWidth: '45%',
      itemStyle: {
        borderRadius: [8, 8, 0, 0],
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#C98B8F' },
            { offset: 1, color: '#E8B4B8' },
          ],
        },
      },
      label: { show: true, position: 'top', color: '#475569', fontSize: 12, fontWeight: 'bold' },
      data: segmentByDemand.map((s) => s.count),
    }],
  };

  const churnOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', right: 10, top: 'center', textStyle: { fontSize: 12, color: '#64748B' } },
    color: ['#C98B8F', '#D99A9F', '#E8B4B8', '#F3D1D3', '#FAE8E9'],
    series: [{
      type: 'pie',
      radius: ['40%', '68%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 13, fontWeight: 'bold' } },
      data: churnAggregated,
    }],
  };

  const customerColumns = [
    { key: 'name', header: '客户姓名', render: (r: CustomerSegment) => (
      <span className="font-medium text-slate-700">{maskName(r.name)}</span>
    ) },
    { key: 'phone', header: '联系电话', render: (r: CustomerSegment) => (
      <span className="text-slate-500 font-mono text-xs">{r.phone}</span>
    ) },
    { key: 'segment', header: '客户分层', render: (r: CustomerSegment) => {
      const map: Record<string, { text: string; cls: string }> = {
        new: { text: '新客', cls: 'bg-rose-50 text-rose-600' },
        returning: { text: '老客', cls: 'bg-emerald-50 text-emerald-600' },
      };
      const s = map[r.segment];
      return <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${s.cls}`}>{s.text}</span>;
    } },
    { key: 'skinType', header: '肤质', render: (r: CustomerSegment) => (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
        r.skinType === 'sensitive'
          ? 'bg-amber-50 text-amber-600'
          : 'bg-blue-50 text-blue-600'
      }`}>{r.skinType === 'sensitive' ? '敏感肌' : '普通肌'}</span>
    ) },
    { key: 'demand', header: '诉求', render: (r: CustomerSegment) => {
      const map: Record<string, string> = { spot: '祛斑', whiten: '美白', antiage: '抗衰', other: '其他' };
      return <span className="text-slate-600">{map[r.demand]}</span>;
    } },
    { key: 'storeName', header: '所属门店', className: 'text-slate-500' },
    { key: 'totalVisits', header: '到店次数', align: 'center' as const, className: 'text-slate-700 font-semibold' },
    { key: 'totalSpent', header: '累计消费', align: 'right' as const, render: (r: CustomerSegment) => (
  <span className="font-data font-semibold text-slate-800">¥{r.totalSpent.toLocaleString()}</span>
) },
    { key: 'lastVisit', header: '最近到店', align: 'center' as const, className: 'text-slate-500' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="客户洞察" description="客户分层画像、敏感肌特征及流失归因全景" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SectionCard title="新老客分布" subtitle="按新客/老客分层">
          <ReactECharts option={newReturnOption} style={{ height: 280 }} />
        </SectionCard>
        <SectionCard title="肤质分布" subtitle="敏感肌玫瑰图">
          <ReactECharts option={skinOption} style={{ height: 280 }} />
        </SectionCard>
        <SectionCard title="诉求类型" subtitle="客户核心诉求">
          <ReactECharts option={demandOption} style={{ height: 280 }} />
        </SectionCard>
      </div>

      <SectionCard
        title="客户清单"
        subtitle={`共 ${filteredCustomers.length} 位客户`}
        right={(
          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setFilter(t.key)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                  filter === t.key
                    ? 'bg-rose-gradient text-white shadow-rose'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      >
        <DataTable columns={customerColumns} data={filteredCustomers} />
      </SectionCard>

      <SectionCard title="流失原因汇总" subtitle="全体顾问客户流失归因统计">
        <ReactECharts option={churnOption} style={{ height: 300 }} />
      </SectionCard>
    </div>
  );
}

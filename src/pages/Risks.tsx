import { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Clock, MessageSquareWarning, ImageOff, CalendarX } from 'lucide-react';
import { KPICard, PageHeader, SectionCard, DataTable } from '../components/ui/DashboardComponents';
import { riskList } from '../data/mockData';
import type { RiskItem, RiskLevel, RiskType } from '../types';

type LevelFilter = RiskLevel | 'all';
type StatusFilter = 'resolved' | 'unresolved' | 'all';

const typeMeta: Record<RiskType, { title: string; icon: typeof Clock; accent: 'rose' | 'amber' | 'blue' | 'violet' }> = {
  interval: { title: '治疗间隔', icon: Clock, accent: 'rose' },
  complaint: { title: '术后投诉', icon: MessageSquareWarning, accent: 'amber' },
  photo_missing: { title: '照片缺失', icon: ImageOff, accent: 'blue' },
  overdue: { title: '超期未做', icon: CalendarX, accent: 'violet' },
};

const levelMeta: Record<RiskLevel, { label: string; bg: string; text: string; dot: string }> = {
  high: { label: '高风险', bg: 'bg-rose-50', text: 'text-rose-600', dot: 'bg-rose-500' },
  medium: { label: '中风险', bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
  low: { label: '低风险', bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
};

export default function Risks() {
  const [risks, setRisks] = useState<RiskItem[]>(riskList);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const overview = useMemo(() => {
    const types: RiskType[] = ['interval', 'complaint', 'photo_missing', 'overdue'];
    return types.map((t) => {
      const items = risks.filter((r) => r.type === t);
      return {
        type: t,
        total: items.length,
        unresolved: items.filter((r) => !r.resolved).length,
      };
    });
  }, [risks]);

  const levelDistribution = useMemo(() => {
    const counts = { high: 0, medium: 0, low: 0 };
    risks.forEach((r) => (counts[r.level] += 1));
    return counts;
  }, [risks]);

  const weeklyTrend = useMemo(() => {
    const weeks = Array.from({ length: 8 }, (_, i) => `第${8 - i}周`);
    const base = [2, 4, 3, 5, 4, 6, 5, 7];
    return weeks.map((w, i) => ({
      week: w,
      high: Math.max(0, base[i] - 2 + Math.round(Math.sin(i) * 1)),
      medium: base[i],
      low: Math.max(0, Math.round(base[i] * 0.8 + Math.cos(i) * 1)),
    }));
  }, []);

  const filteredRisks = useMemo(() => {
    return risks.filter((r) => {
      if (levelFilter !== 'all' && r.level !== levelFilter) return false;
      if (statusFilter === 'resolved' && !r.resolved) return false;
      if (statusFilter === 'unresolved' && r.resolved) return false;
      return true;
    });
  }, [risks, levelFilter, statusFilter]);

  const toggle = (riskId: string) => {
    setRisks((prev) => prev.map((r) => (r.riskId === riskId ? { ...r, resolved: !r.resolved } : r)));
  };

  const pieOption = useMemo(
    () => ({
      tooltip: { trigger: 'item', backgroundColor: '#fff', borderColor: '#F1F5F9', borderWidth: 1, textStyle: { color: '#1E293B', fontSize: 12 } },
      legend: { orient: 'vertical', right: 24, top: 'center', textStyle: { fontSize: 12, color: '#64748B' }, itemWidth: 10, itemHeight: 10 },
      color: ['#EF4444', '#F59E0B', '#10B981'],
      series: [
        {
          type: 'pie',
          radius: ['55%', '75%'],
          center: ['38%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 3 },
          label: { show: false },
          data: [
            { value: levelDistribution.high, name: '高风险' },
            { value: levelDistribution.medium, name: '中风险' },
            { value: levelDistribution.low, name: '低风险' },
          ],
        },
      ],
    }),
    [levelDistribution]
  );

  const lineOption = useMemo(
    () => ({
      tooltip: { trigger: 'axis', backgroundColor: '#fff', borderColor: '#F1F5F9', borderWidth: 1, textStyle: { color: '#1E293B', fontSize: 12 } },
      legend: { data: ['高风险', '中风险', '低风险'], bottom: 0, textStyle: { fontSize: 11, color: '#64748B' }, icon: 'circle', itemWidth: 8, itemHeight: 8 },
      grid: { left: 40, right: 24, top: 20, bottom: 48 },
      xAxis: {
        type: 'category',
        data: weeklyTrend.map((p) => p.week),
        axisLine: { lineStyle: { color: '#E2E8F0' } },
        axisLabel: { color: '#94A3B8', fontSize: 11 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisLabel: { color: '#94A3B8', fontSize: 11 },
        splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
      },
      series: [
        { name: '高风险', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, lineStyle: { width: 2.5, color: '#EF4444' }, itemStyle: { color: '#EF4444', borderColor: '#fff', borderWidth: 2 }, data: weeklyTrend.map((p) => p.high) },
        { name: '中风险', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, lineStyle: { width: 2.5, color: '#F59E0B' }, itemStyle: { color: '#F59E0B', borderColor: '#fff', borderWidth: 2 }, data: weeklyTrend.map((p) => p.medium) },
        { name: '低风险', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, lineStyle: { width: 2.5, color: '#10B981' }, itemStyle: { color: '#10B981', borderColor: '#fff', borderWidth: 2 }, data: weeklyTrend.map((p) => p.low) },
      ],
    }),
    [weeklyTrend]
  );

  return (
    <div className="space-y-6">
      <PageHeader title="风险管理" description="全链路风险监测与预警，及时发现并处理潜在经营隐患" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {overview.map((item, idx) => {
          const meta = typeMeta[item.type];
          const Icon = meta.icon;
          return (
            <KPICard
              key={item.type}
              title={meta.title}
              value={item.total}
              icon={<Icon className="w-5 h-5" />}
              accent={meta.accent}
              className={`opacity-0 animate-fade-in-up stagger-${idx + 1}`}
              valueClassName="!text-2xl"
            >
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  未处理 {item.unresolved}
                </span>
              </div>
            </KPICard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <SectionCard title="风险等级分布" subtitle="当前各等级风险占比情况" className="lg:col-span-2 opacity-0 animate-fade-in-up stagger-5">
          <ReactECharts option={pieOption} style={{ height: 260 }} notMerge lazyUpdate />
        </SectionCard>

        <SectionCard title="风险趋势分析" subtitle="近8周风险数量变化趋势（按周统计）" className="lg:col-span-3 opacity-0 animate-fade-in-up stagger-6">
          <ReactECharts option={lineOption} style={{ height: 260 }} notMerge lazyUpdate />
        </SectionCard>
      </div>

      <SectionCard
        title="风险清单"
        subtitle={`共 ${filteredRisks.length} 条风险记录`}
        className="opacity-0 animate-fade-in-up stagger-7"
        right={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-full">
              {(['all', 'high', 'medium', 'low'] as LevelFilter[]).map((lv) => (
                <button
                  key={lv}
                  onClick={() => setLevelFilter(lv)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    levelFilter === lv ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {lv === 'all' ? '全部等级' : levelMeta[lv].label}
                </button>
              ))}
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-full">
              {(['all', 'unresolved', 'resolved'] as StatusFilter[]).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    statusFilter === st ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {st === 'all' ? '全部状态' : st === 'resolved' ? '已处理' : '未处理'}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <DataTable
          columns={[
            {
              key: 'type',
              header: '类型',
              className: 'w-20',
              render: (r: RiskItem) => {
                const meta = typeMeta[r.type];
                const Icon = meta.icon;
                return (
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    meta.accent === 'rose' ? 'bg-rose-50 text-rose-600' :
                    meta.accent === 'amber' ? 'bg-amber-50 text-amber-600' :
                    meta.accent === 'blue' ? 'bg-blue-50 text-blue-600' :
                    'bg-violet-50 text-violet-600'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                );
              },
            },
            { key: 'customerName', header: '客户', render: (r: RiskItem) => <span className="font-medium text-slate-800">{r.customerName}</span> },
            { key: 'storeName', header: '门店', render: (r: RiskItem) => <span className="text-slate-600">{r.storeName}</span> },
            { key: 'description', header: '描述', className: '!whitespace-normal max-w-xs', render: (r: RiskItem) => <span className="text-slate-600 text-xs leading-relaxed">{r.description}</span> },
            {
              key: 'level',
              header: '等级',
              align: 'center',
              className: 'w-24',
              render: (r: RiskItem) => {
                const lm = levelMeta[r.level];
                return (
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${lm.bg} ${lm.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${lm.dot}`} />
                    {lm.label}
                  </span>
                );
              },
            },
            { key: 'date', header: '日期', align: 'center', className: 'w-28', render: (r: RiskItem) => <span className="text-slate-500 font-data text-xs">{r.date}</span> },
            {
              key: 'resolved',
              header: '处理',
              align: 'center',
              className: 'w-24',
              render: (r: RiskItem) => (
                <button
                  onClick={() => toggle(r.riskId)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    r.resolved
                      ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${r.resolved ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                  {r.resolved ? '已处理' : '标记处理'}
                </button>
              ),
            },
          ]}
          data={filteredRisks}
        />
      </SectionCard>
    </div>
  );
}

import { useMemo, useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  Users,
  Handshake,
  PlayCircle,
  CheckCircle2,
  Banknote,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';
import { KPICard, PageHeader, SectionCard, DataTable } from '../components/ui/DashboardComponents';
import { storeKPIList, generateTrendData } from '../data/mockData';
import { useAppStore } from '../store/useAppStore';
import type { StoreKPI, TrendPoint } from '../types';

function generateSparkline(base: number, variance = 0.12, count = 14): number[] {
  const data: number[] = [];
  let val = base * (1 - variance);
  for (let i = 0; i < count; i++) {
    const trend = 1 + (i / count) * 0.1;
    const noise = (Math.sin(i * 0.8) + 1) * 0.05;
    val = base * trend * (1 - variance + noise);
    data.push(val);
  }
  return data;
}

function aggregateKPIs(stores: StoreKPI[]) {
  const total = stores.reduce(
    (acc, s) => {
      acc.consultation += s.consultationCount;
      acc.deal += s.dealCount;
      acc.avgPriceWeight += s.avgPrice * s.dealCount;
      acc.dealTotal += s.dealCount;
      acc.startWeight += s.startRate * s.dealCount;
      acc.completeWeight += s.completeRate * s.dealCount;
      acc.renewWeight += s.renewRate * s.dealCount;
      return acc;
    },
    { consultation: 0, deal: 0, avgPriceWeight: 0, dealTotal: 0, startWeight: 0, completeWeight: 0, renewWeight: 0 }
  );
  const last = stores.reduce(
    (acc, s) => {
      acc.consultation += s.lastPeriod.consultation;
      acc.deal += s.lastPeriod.deal;
      acc.avgPriceWeight += s.lastPeriod.avgPrice * s.lastPeriod.deal;
      acc.dealTotal += s.lastPeriod.deal;
      acc.startWeight += s.lastPeriod.start * s.lastPeriod.deal;
      acc.completeWeight += s.lastPeriod.complete * s.lastPeriod.deal;
      acc.renewWeight += s.lastPeriod.renew * s.lastPeriod.deal;
      return acc;
    },
    { consultation: 0, deal: 0, avgPriceWeight: 0, dealTotal: 0, startWeight: 0, completeWeight: 0, renewWeight: 0 }
  );
  const avgPrice = total.dealTotal > 0 ? total.avgPriceWeight / total.dealTotal : 0;
  const lastAvgPrice = last.dealTotal > 0 ? last.avgPriceWeight / last.dealTotal : 0;
  return {
    consultation: total.consultation,
    consultationChange: total.consultation > 0 ? (total.consultation - last.consultation) / last.consultation : 0,
    deal: total.deal,
    dealChange: total.deal > 0 ? (total.deal - last.deal) / last.deal : 0,
    startRate: total.dealTotal > 0 ? total.startWeight / total.dealTotal : 0,
    startRateChange: total.dealTotal > 0 ? (total.startWeight / total.dealTotal - last.startWeight / last.dealTotal) / (last.startWeight / last.dealTotal || 1) : 0,
    completeRate: total.dealTotal > 0 ? total.completeWeight / total.dealTotal : 0,
    completeRateChange: total.dealTotal > 0 ? (total.completeWeight / total.dealTotal - last.completeWeight / last.dealTotal) / (last.completeWeight / last.dealTotal || 1) : 0,
    avgPrice,
    avgPriceChange: avgPrice > 0 ? (avgPrice - lastAvgPrice) / lastAvgPrice : 0,
    renewRate: total.dealTotal > 0 ? total.renewWeight / total.dealTotal : 0,
    renewRateChange: total.dealTotal > 0 ? (total.renewWeight / total.dealTotal - last.renewWeight / last.dealTotal) / (last.renewWeight / last.dealTotal || 1) : 0,
  };
}

const storeColors = ['#C98B8F', '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

export default function Overview() {
  const navigate = useNavigate();
  const { selectedStores, timeGranularity, setTimeGranularity } = useAppStore();
  const activeStores = selectedStores.length > 0 ? selectedStores : storeKPIList;
  const [localGranularity, setLocalGranularity] = useState<'day' | 'week' | 'month'>(timeGranularity);
  const rankTableRef = useRef<HTMLDivElement>(null);

  const aggregated = useMemo(() => aggregateKPIs(activeStores), [activeStores]);
  const globalTrend = useMemo(() => generateTrendData(localGranularity), [localGranularity]);

  const storeTrends = useMemo(() => {
    return activeStores.map((store) => {
      const baseTrend = generateTrendData(localGranularity);
      const scale = store.consultationCount / 1000;
      return {
        ...store,
        trend: baseTrend.map((p: TrendPoint) => ({
          ...p,
          consultationCount: Math.round(p.consultationCount * scale * (0.85 + Math.random() * 0.3)),
        })),
      };
    });
  }, [activeStores, localGranularity]);

  const lineOption = useMemo(() => ({
    tooltip: { trigger: 'axis', backgroundColor: '#fff', borderColor: '#F1F5F9', borderWidth: 1, textStyle: { color: '#1E293B', fontSize: 12 } },
    legend: { data: activeStores.map(s => s.storeName), bottom: 0, textStyle: { fontSize: 11, color: '#64748B' }, icon: 'circle', itemWidth: 8, itemHeight: 8 },
    grid: { left: 48, right: 24, top: 20, bottom: 56 },
    xAxis: {
      type: 'category',
      data: globalTrend.map(p => p.date),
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
    series: storeTrends.map((store, idx) => ({
      name: store.storeName,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      showSymbol: false,
      lineStyle: { width: 2.5, color: storeColors[idx % storeColors.length] },
      itemStyle: { color: storeColors[idx % storeColors.length], borderColor: '#fff', borderWidth: 2 },
      areaStyle: idx === 0 ? {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [{ offset: 0, color: 'rgba(201,139,143,0.28)' }, { offset: 1, color: 'rgba(201,139,143,0.02)' }],
        },
      } : undefined,
      data: store.trend.map(p => p.consultationCount),
    })),
  }), [storeTrends, globalTrend, activeStores]);

  const rankingData = useMemo(() => {
    return [...storeKPIList]
      .map(s => ({
        ...s,
        compositeScore: Math.round((s.startRate * 0.25 + s.completeRate * 0.25 + s.renewRate * 0.25 + (s.dealCount / s.consultationCount) * 0.25) * 1000) / 10,
        dealRate: s.dealCount / s.consultationCount,
      }))
      .sort((a, b) => b.compositeScore - a.compositeScore)
      .map((s, idx) => ({ ...s, rank: idx + 1 }));
  }, []);

  const handleGranularityChange = (g: 'day' | 'week' | 'month') => {
    setLocalGranularity(g);
    setTimeGranularity(g);
  };

  useEffect(() => {
    const el = rankTableRef.current;
    if (!el) return;
    const handle = (e: MouseEvent) => {
      const tr = (e.target as HTMLElement).closest('tr');
      if (!tr || !tr.parentElement) return;
      const idx = Array.from(tr.parentElement.children).indexOf(tr);
      if (idx >= 0 && idx < rankingData.length) {
        navigate(`/store/${rankingData[idx].storeId}`);
      }
    };
    el.addEventListener('click', handle);
    return () => el.removeEventListener('click', handle);
  }, [rankingData, navigate]);

  return (
    <div className="space-y-6">
      <PageHeader title="经营总览" description="多店核心经营指标全景监控，实时洞察业务健康度" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <KPICard title="咨询量" value={aggregated.consultation} change={aggregated.consultationChange} accent="rose" icon={<Users className="w-5 h-5" />} sparklineData={generateSparkline(aggregated.consultation)} className="opacity-0 animate-fade-in-up stagger-1" />
        <KPICard title="成交量" value={aggregated.deal} change={aggregated.dealChange} accent="violet" icon={<Handshake className="w-5 h-5" />} sparklineData={generateSparkline(aggregated.deal)} className="opacity-0 animate-fade-in-up stagger-2" />
        <KPICard title="开疗率" value={(aggregated.startRate * 100).toFixed(1)} suffix="%" change={aggregated.startRateChange} accent="blue" icon={<PlayCircle className="w-5 h-5" />} sparklineData={generateSparkline(aggregated.startRate * 100)} className="opacity-0 animate-fade-in-up stagger-3" />
        <KPICard title="完疗率" value={(aggregated.completeRate * 100).toFixed(1)} suffix="%" change={aggregated.completeRateChange} accent="emerald" icon={<CheckCircle2 className="w-5 h-5" />} sparklineData={generateSparkline(aggregated.completeRate * 100)} className="opacity-0 animate-fade-in-up stagger-4" />
        <KPICard title="客单价" value={Math.round(aggregated.avgPrice)} prefix="¥" change={aggregated.avgPriceChange} accent="amber" icon={<Banknote className="w-5 h-5" />} sparklineData={generateSparkline(aggregated.avgPrice)} className="opacity-0 animate-fade-in-up stagger-5" />
        <KPICard title="续卡率" value={(aggregated.renewRate * 100).toFixed(1)} suffix="%" change={aggregated.renewRateChange} accent="rose" icon={<RefreshCw className="w-5 h-5" />} sparklineData={generateSparkline(aggregated.renewRate * 100)} className="opacity-0 animate-fade-in-up stagger-6" />
      </div>

      <SectionCard
        title="多店咨询量趋势对比"
        subtitle={`按${localGranularity === 'day' ? '日' : localGranularity === 'week' ? '周' : '月'}粒度展示各门店咨询量变化`}
        className="opacity-0 animate-fade-in-up stagger-7"
        right={
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-full">
            {(['day', 'week', 'month'] as const).map(g => (
              <button
                key={g}
                onClick={() => handleGranularityChange(g)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  localGranularity === g ? 'bg-gradient-to-r from-[#E8B4B8] to-[#C98B8F] text-white shadow-md' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {g === 'day' ? '日' : g === 'week' ? '周' : '月'}
              </button>
            ))}
          </div>
        }
      >
        <ReactECharts option={lineOption} style={{ height: 360 }} notMerge lazyUpdate />
      </SectionCard>

      <SectionCard
        title="门店综合排名"
        subtitle="基于开疗率、完疗率、续卡率、成交率加权计算综合得分 · 点击门店行可进入详情视图"
        className="opacity-0 animate-fade-in-up stagger-8"
      >
        <div ref={rankTableRef}>
          <DataTable
            columns={[
            { key: 'rank', header: '排名', align: 'center', className: 'w-16', render: (r) => (
              <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                r.rank === 1 ? 'bg-gradient-to-br from-[#E8B4B8] to-[#C98B8F] text-white' :
                r.rank === 2 ? 'bg-slate-200 text-slate-700' :
                r.rank === 3 ? 'bg-amber-100 text-amber-700' :
                'bg-slate-50 text-slate-500'
              }`}>{r.rank}</span>
            )},
            { key: 'storeName', header: '门店', render: (r) => (
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-50 to-rose-100 flex items-center justify-center text-rose-600 font-serif font-bold text-sm">{r.storeName.slice(0, 2)}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800 truncate">{r.storeName}</div>
                  <div className="text-xs text-slate-400">{r.city}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              </div>
            )},
            { key: 'consultationCount', header: '咨询量', align: 'right', render: (r) => <span className="font-data text-slate-700">{r.consultationCount.toLocaleString()}</span> },
            { key: 'dealRate', header: '成交率', align: 'right', render: (r) => <span className="font-data text-slate-700">{(r.dealRate * 100).toFixed(1)}%</span> },
            { key: 'startRate', header: '开疗率', align: 'right', render: (r) => <span className="font-data text-slate-700">{(r.startRate * 100).toFixed(1)}%</span> },
            { key: 'completeRate', header: '完疗率', align: 'right', render: (r) => <span className="font-data text-slate-700">{(r.completeRate * 100).toFixed(1)}%</span> },
            { key: 'renewRate', header: '续卡率', align: 'right', render: (r) => <span className="font-data text-slate-700">{(r.renewRate * 100).toFixed(1)}%</span> },
            { key: 'compositeScore', header: '综合得分', align: 'right', render: (r) => (
              <div className="flex items-center justify-end gap-2">
                <div className="w-20 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#E8B4B8] to-[#C98B8F]" style={{ width: `${r.compositeScore}%` }} />
                </div>
                <span className="font-data font-semibold text-[#C98B8F] text-sm w-11 text-right">{r.compositeScore.toFixed(1)}</span>
              </div>
            )},
          ]}
          data={rankingData}
          rowClassName={(r) => `cursor-pointer group hover:bg-rose-50/40 transition-colors${r ? '' : ''}`}
          />
        </div>
      </SectionCard>
    </div>
  );
}

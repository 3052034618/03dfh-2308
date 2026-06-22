import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  ArrowLeft,
  Users,
  Handshake,
  PlayCircle,
  CheckCircle2,
  Banknote,
  RefreshCw,
} from 'lucide-react';
import { KPICard, SectionCard, DataTable, ProgressBar } from '../components/ui/DashboardComponents';
import {
  storeKPIList,
  packageList,
  doctorList,
  advisorList,
  appointmentAbnormalList,
  riskList,
  generateTrendData,
} from '../data/mockData';
import { useAppStore } from '../store/useAppStore';

function Donut({ rate, size = 64, stroke = 7 }: { rate: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F1F5F9" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#storeDonutGrad)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * rate} ${c}`} />
        <defs><linearGradient id="storeDonutGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#E8B4B8" /><stop offset="100%" stopColor="#C98B8F" /></linearGradient></defs>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center"><span className="font-data font-bold text-slate-800" style={{ fontSize: size * 0.22 }}>{(rate * 100).toFixed(1)}%</span></div>
    </div>
  );
}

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

const abnormalTypeMap: Record<string, { label: string; className: string }> = {
  missed: { label: '爽约', className: 'tag-danger' },
  rescheduled: { label: '改期', className: 'tag-warning' },
  overdue: { label: '超期', className: 'tag-info' },
};

const followStatusMap: Record<string, { label: string; className: string }> = {
  pending: { label: '待跟进', className: 'tag-danger' },
  contacted: { label: '已联系', className: 'tag-warning' },
  resolved: { label: '已解决', className: 'tag-success' },
};

const riskLevelMap: Record<string, { label: string; className: string }> = {
  high: { label: '高', className: 'tag-danger' },
  medium: { label: '中', className: 'tag-warning' },
  low: { label: '低', className: 'tag-info' },
};

const riskTypeMap: Record<string, string> = {
  complaint: '客户投诉',
  interval: '间隔过长',
  photo_missing: '照片缺失',
  overdue: '预约超期',
};

export default function StoreDetail() {
  const { storeId } = useParams<{ storeId: string }>();
  const navigate = useNavigate();
  const { timeGranularity } = useAppStore();

  const store = useMemo(() => storeKPIList.find((s) => s.storeId === storeId), [storeId]);

  const storeDoctors = useMemo(() => doctorList.filter((d) => d.storeName === store?.storeName), [store]);
  const storeAdvisors = useMemo(() => advisorList.filter((a) => a.storeName === store?.storeName), [store]);
  const storeAbnormal = useMemo(() => appointmentAbnormalList.filter((a) => a.storeName === store?.storeName), [store]);
  const storeRisks = useMemo(() => riskList.filter((r) => r.storeName === store?.storeName), [store]);

  const trendOption = useMemo(() => {
    if (!store) return {};
    const data = generateTrendData('week');
    const scale = store.consultationCount / 1000;
    return {
      tooltip: { trigger: 'axis', backgroundColor: '#fff', borderColor: '#F1F5F9', borderWidth: 1, textStyle: { color: '#1E293B', fontSize: 12 } },
      legend: { data: ['开疗率', '完疗率'], bottom: 0, textStyle: { fontSize: 11, color: '#64748B' }, icon: 'circle', itemWidth: 8, itemHeight: 8 },
      grid: { left: 48, right: 24, top: 20, bottom: 56 },
      xAxis: {
        type: 'category',
        data: data.map((p) => p.date),
        axisLine: { lineStyle: { color: '#E2E8F0' } },
        axisLabel: { color: '#94A3B8', fontSize: 11 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        min: 0.5,
        max: 1,
        axisLabel: { color: '#94A3B8', fontSize: 11, formatter: (v: number) => `${(v * 100).toFixed(0)}%` },
        splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
      },
      series: [
        {
          name: '开疗率',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          showSymbol: false,
          lineStyle: { width: 2.5, color: '#C98B8F' },
          itemStyle: { color: '#C98B8F', borderColor: '#fff', borderWidth: 2 },
          areaStyle: {
            color: {
              type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [{ offset: 0, color: 'rgba(201,139,143,0.28)' }, { offset: 1, color: 'rgba(201,139,143,0.02)' }],
            },
          },
          data: data.map((p) => Math.min(0.92, Math.max(0.65, p.startRate * scale + store.startRate - 0.76))),
        },
        {
          name: '完疗率',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          showSymbol: false,
          lineStyle: { width: 2.5, color: '#8B5CF6' },
          itemStyle: { color: '#8B5CF6', borderColor: '#fff', borderWidth: 2 },
          data: data.map((p) => Math.min(0.97, Math.max(0.82, p.completeRate * scale + store.completeRate - 0.9))),
        },
      ],
    };
  }, [store]);

  const packageOption = useMemo(() => {
    if (!store) return {};
    const scale = store.dealCount / 700;
    const colors = ['#C98B8F', '#E8B4B8', '#D4A574', '#B8956E'];
    return {
      tooltip: { trigger: 'item', backgroundColor: '#fff', borderColor: '#F1F5F9', borderWidth: 1, textStyle: { color: '#1E293B', fontSize: 12 }, formatter: '{b}: ¥{c} ({d}%)' },
      legend: { orient: 'vertical', right: 10, top: 'center', textStyle: { fontSize: 11, color: '#64748B' }, icon: 'circle', itemWidth: 8, itemHeight: 8 },
      series: [
        {
          type: 'pie',
          radius: ['50%', '75%'],
          center: ['38%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 13, fontWeight: 'bold', color: '#1E293B' } },
          data: packageList.map((p, i) => ({
            name: p.name,
            value: Math.round(p.revenue * scale * (0.85 + i * 0.05)),
            itemStyle: { color: colors[i] },
          })),
        },
      ],
    };
  }, [store]);

  const staffOption = useMemo(() => {
    if (!store) return {};
    const names = [...storeDoctors.map((d) => d.doctorName), ...storeAdvisors.map((a) => a.advisorName)];
    return {
      tooltip: { trigger: 'axis', backgroundColor: '#fff', borderColor: '#F1F5F9', borderWidth: 1, textStyle: { color: '#1E293B', fontSize: 12 }, axisPointer: { type: 'cross' } },
      legend: { data: ['方案数/续费数', '回访率'], bottom: 0, textStyle: { fontSize: 11, color: '#64748B' }, icon: 'circle', itemWidth: 8, itemHeight: 8 },
      grid: { left: 48, right: 56, top: 20, bottom: 56 },
      xAxis: {
        type: 'category',
        data: names,
        axisLine: { lineStyle: { color: '#E2E8F0' } },
        axisLabel: { color: '#94A3B8', fontSize: 11, rotate: 0 },
        axisTick: { show: false },
      },
      yAxis: [
        {
          type: 'value',
          name: '数量',
          axisLabel: { color: '#94A3B8', fontSize: 11 },
          splitLine: { lineStyle: { color: '#F1F5F9', type: 'dashed' } },
        },
        {
          type: 'value',
          name: '回访率',
          min: 0,
          max: 1,
          axisLabel: { color: '#94A3B8', fontSize: 11, formatter: (v: number) => `${(v * 100).toFixed(0)}%` },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '方案数/续费数',
          type: 'bar',
          barWidth: '40%',
          itemStyle: {
            borderRadius: [6, 6, 0, 0],
            color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#E8B4B8' }, { offset: 1, color: '#C98B8F' }] },
          },
          data: [...storeDoctors.map((d) => d.planCount), ...storeAdvisors.map((a) => a.renewCount)],
        },
        {
          name: '回访率',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { width: 2.5, color: '#8B5CF6' },
          itemStyle: { color: '#8B5CF6', borderColor: '#fff', borderWidth: 2 },
          data: [...storeDoctors.map((d) => 1 - d.abnormalRate), ...storeAdvisors.map((a) => a.followCompleteRate)],
        },
      ],
    };
  }, [store, storeDoctors, storeAdvisors]);

  if (!store) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-slate-500">门店不存在</p>
      </div>
    );
  }

  const consultationChange = (store.consultationCount - store.lastPeriod.consultation) / store.lastPeriod.consultation;
  const dealChange = (store.dealCount - store.lastPeriod.deal) / store.lastPeriod.deal;
  const startRateChange = (store.startRate - store.lastPeriod.start) / store.lastPeriod.start;
  const completeRateChange = (store.completeRate - store.lastPeriod.complete) / store.lastPeriod.complete;
  const avgPriceChange = (store.avgPrice - store.lastPeriod.avgPrice) / store.lastPeriod.avgPrice;
  const renewRateChange = (store.renewRate - store.lastPeriod.renew) / store.lastPeriod.renew;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between opacity-0 animate-fade-in-up stagger-1">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-card hover:shadow-card-hover transition-all duration-300 text-slate-600 hover:text-[#C98B8F]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-title text-2xl leading-tight">{store.storeName}</h2>
              <span className="tag tag-info">{store.city}</span>
            </div>
            <p className="text-sm text-slate-500 mt-1.5">门店详情 - 核心经营指标与人员表现全景</p>
          </div>
        </div>
        <button onClick={() => navigate('/overview')} className="btn-secondary">
          <ArrowLeft className="w-4 h-4" />
          返回总览
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <KPICard title="咨询量" value={store.consultationCount} change={consultationChange} accent="rose" icon={<Users className="w-5 h-5" />} sparklineData={generateSparkline(store.consultationCount)} className="opacity-0 animate-fade-in-up stagger-1" />
        <KPICard title="成交量" value={store.dealCount} change={dealChange} accent="violet" icon={<Handshake className="w-5 h-5" />} sparklineData={generateSparkline(store.dealCount)} className="opacity-0 animate-fade-in-up stagger-2" />
        <KPICard title="开疗率" value={(store.startRate * 100).toFixed(1)} suffix="%" change={startRateChange} accent="blue" icon={<PlayCircle className="w-5 h-5" />} sparklineData={generateSparkline(store.startRate * 100)} className="opacity-0 animate-fade-in-up stagger-3" />
        <KPICard title="完疗率" value={(store.completeRate * 100).toFixed(1)} suffix="%" change={completeRateChange} accent="emerald" icon={<CheckCircle2 className="w-5 h-5" />} sparklineData={generateSparkline(store.completeRate * 100)} className="opacity-0 animate-fade-in-up stagger-4" />
        <KPICard title="客单价" value={store.avgPrice} prefix="¥" change={avgPriceChange} accent="amber" icon={<Banknote className="w-5 h-5" />} sparklineData={generateSparkline(store.avgPrice)} className="opacity-0 animate-fade-in-up stagger-5" />
        <KPICard title="续卡率" value={(store.renewRate * 100).toFixed(1)} suffix="%" change={renewRateChange} accent="rose" icon={<RefreshCw className="w-5 h-5" />} sparklineData={generateSparkline(store.renewRate * 100)} className="opacity-0 animate-fade-in-up stagger-6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SectionCard title="转化趋势" subtitle="近13周开疗率与完疗率变化" className="opacity-0 animate-fade-in-up stagger-7">
          <ReactECharts option={trendOption} style={{ height: 300 }} notMerge lazyUpdate />
        </SectionCard>
        <SectionCard title="套餐结构" subtitle="各套餐营收占比" className="opacity-0 animate-fade-in-up stagger-8">
          <ReactECharts option={packageOption} style={{ height: 300 }} notMerge lazyUpdate />
        </SectionCard>
        <SectionCard title="人员效率" subtitle="医生方案数与顾问回访率" className="opacity-0 animate-fade-in-up stagger-9">
          <ReactECharts option={staffOption} style={{ height: 300 }} notMerge lazyUpdate />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="医生表现" subtitle={`本门店 ${storeDoctors.length} 位医生综合评估`} className="opacity-0 animate-fade-in-up stagger-10">
          <DataTable
            columns={[
              { key: 'rank', header: '排名', align: 'center', className: 'w-16', render: (_r, i) => (
                <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                  i === 0 ? 'bg-gradient-to-br from-[#E8B4B8] to-[#C98B8F] text-white' :
                  i === 1 ? 'bg-slate-200 text-slate-700' :
                  i === 2 ? 'bg-amber-100 text-amber-700' :
                  'bg-slate-50 text-slate-500'
                }`}>{i + 1}</span>
              )},
              { key: 'doctorName', header: '医生名', render: (r) => (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-50 to-rose-100 flex items-center justify-center text-rose-600 font-serif font-bold text-xs">{r.avatar}</div>
                  <div><div className="font-medium text-slate-800">{r.doctorName}</div><div className="text-xs text-slate-400">{r.title}</div></div>
                </div>
              )},
              { key: 'planCount', header: '方案数', align: 'right', render: (r) => <span className="font-data text-slate-700">{r.planCount}</span> },
              { key: 'avgSatisfaction', header: '满意度', align: 'right', render: (r) => <span className="font-data text-emerald-600">{r.avgSatisfaction.toFixed(2)}</span> },
              { key: 'abnormalRate', header: '异常率', align: 'right', render: (r) => <span className="font-data text-red-500">{(r.abnormalRate * 100).toFixed(1)}%</span> },
              { key: 'compositeScore', header: '综合评分', render: (r) => <ProgressBar value={r.compositeScore} height={6} showLabel={false} /> },
            ]}
            data={storeDoctors}
          />
        </SectionCard>
        <SectionCard title="顾问表现" subtitle={`本门店 ${storeAdvisors.length} 位顾问业绩统计`} className="opacity-0 animate-fade-in-up stagger-11">
          <DataTable
            columns={[
              { key: 'advisorName', header: '顾问名', render: (r) => (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-50 to-rose-100 flex items-center justify-center text-rose-600 font-serif font-bold text-xs">{r.advisorName.slice(0, 2)}</div>
                  <span className="font-medium text-slate-800">{r.advisorName}</span>
                </div>
              )},
              { key: 'followCompleteRate', header: '回访完成率', align: 'center', render: (r) => <Donut rate={r.followCompleteRate} size={52} stroke={6} /> },
              { key: 'renewCount', header: '续费数', align: 'right', render: (r) => <span className="font-data text-slate-700">{r.renewCount}</span> },
              { key: 'renewAmount', header: '续费金额', align: 'right', render: (r) => <span className="font-data text-[#C98B8F]">¥{(r.renewAmount / 10000).toFixed(1)}万</span> },
              { key: 'churnCount', header: '流失数', align: 'right', render: (r) => <span className="font-data text-red-500">{r.churnCount}</span> },
            ]}
            data={storeAdvisors}
          />
        </SectionCard>
      </div>

      <SectionCard title="预约异常" subtitle={`${storeAbnormal.length} 条异常记录待处理`} className="opacity-0 animate-fade-in-up stagger-12">
        <DataTable
          columns={[
            { key: 'customerName', header: '客户姓名', render: (r) => <span className="font-medium text-slate-800">{r.customerName}</span> },
            { key: 'phone', header: '联系电话', render: (r) => <span className="font-data text-slate-600">{r.phone}</span> },
            { key: 'packageName', header: '套餐类型', render: (r) => <span className="text-slate-600">{r.packageName}</span> },
            { key: 'originalDate', header: '原预约日期', render: (r) => <span className="font-data text-slate-600">{r.originalDate}</span> },
            { key: 'type', header: '异常类型', render: (r) => <span className={abnormalTypeMap[r.type].className}>{abnormalTypeMap[r.type].label}</span> },
            { key: 'advisorName', header: '负责顾问', render: (r) => <span className="text-slate-600">{r.advisorName}</span> },
            { key: 'followStatus', header: '跟进状态', render: (r) => <span className={followStatusMap[r.followStatus].className}>{followStatusMap[r.followStatus].label}</span> },
          ]}
          data={storeAbnormal}
        />
      </SectionCard>

      <SectionCard title="风险预警" subtitle={`${storeRisks.length} 位风险客户需关注`} className="opacity-0 animate-fade-in-up stagger-12">
        <DataTable
          columns={[
            { key: 'level', header: '风险等级', render: (r) => <span className={riskLevelMap[r.level].className}>{riskLevelMap[r.level].label}风险</span> },
            { key: 'type', header: '风险类型', render: (r) => <span className="text-slate-600">{riskTypeMap[r.type]}</span> },
            { key: 'customerName', header: '客户姓名', render: (r) => <span className="font-medium text-slate-800">{r.customerName}</span> },
            { key: 'description', header: '风险描述', render: (r) => <span className="text-slate-600 text-xs max-w-xs truncate block">{r.description}</span> },
            { key: 'date', header: '发现日期', render: (r) => <span className="font-data text-slate-600">{r.date}</span> },
            { key: 'handler', header: '处理人', render: (r) => <span className="text-slate-600">{r.handler || '-'}</span> },
            { key: 'resolved', header: '状态', render: (r) => r.resolved ? <span className="tag-success">已解决</span> : <span className="tag-warning">待处理</span> },
          ]}
          data={storeRisks}
        />
      </SectionCard>
    </div>
  );
}

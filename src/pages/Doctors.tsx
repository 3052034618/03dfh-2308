import { useState, useRef, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { Trophy, X } from 'lucide-react';
import { PageHeader, SectionCard, DataTable, ProgressBar } from '../components/ui/DashboardComponents';
import { doctorList, advisorList } from '../data/mockData';
import type { DoctorMetric } from '../types';

const gradients = [
  'from-rose-400 to-rose-600', 'from-amber-400 to-amber-600', 'from-emerald-400 to-emerald-600',
  'from-blue-400 to-blue-600', 'from-violet-400 to-violet-600', 'from-pink-400 to-pink-600',
  'from-cyan-400 to-cyan-600', 'from-orange-400 to-orange-600',
];

function getGradient(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return gradients[Math.abs(h) % gradients.length];
}

function Avatar({ text, size = 40 }: { text: string; size?: number }) {
  return (
    <div
      className={`rounded-full bg-gradient-to-br ${getGradient(text)} flex items-center justify-center text-white font-semibold shadow-md`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {text}
    </div>
  );
}

const medalColors: Record<number, string> = {
  1: 'bg-yellow-100 text-yellow-600 border-yellow-300',
  2: 'bg-slate-100 text-slate-500 border-slate-300',
  3: 'bg-orange-100 text-orange-600 border-orange-300',
};

function DoctorModal({ doctor, onClose }: { doctor: DoctorMetric; onClose: () => void }) {
  const lineOption = {
    grid: { left: 40, right: 20, top: 24, bottom: 28 },
    tooltip: { trigger: 'axis', valueFormatter: (v: number) => v.toFixed(2) },
    xAxis: { type: 'category', data: doctor.satisfactionTrend.map(d => d.month), axisLine: { lineStyle: { color: '#E2E8F0' } }, axisLabel: { color: '#64748B', fontSize: 12 } },
    yAxis: { type: 'value', min: 4.5, max: 5, axisLine: { show: false }, splitLine: { lineStyle: { color: '#F1F5F9' } }, axisLabel: { color: '#64748B', fontSize: 11 } },
    series: [{
      type: 'line', smooth: true, symbol: 'circle', symbolSize: 8,
      data: doctor.satisfactionTrend.map(d => d.score),
      lineStyle: { color: '#C98B8F', width: 3 },
      itemStyle: { color: '#C98B8F', borderColor: '#fff', borderWidth: 2 },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(201,139,143,0.35)' }, { offset: 1, color: 'rgba(201,139,143,0)' }] } },
    }],
  };

  const barOption = {
    grid: { left: 40, right: 20, top: 24, bottom: 28 },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: doctor.abnormalBreakdown.map(d => d.name), axisLine: { lineStyle: { color: '#E2E8F0' } }, axisLabel: { color: '#64748B', fontSize: 11 } },
    yAxis: { type: 'value', minInterval: 1, axisLine: { show: false }, splitLine: { lineStyle: { color: '#F1F5F9' } }, axisLabel: { color: '#64748B', fontSize: 11 } },
    series: [{
      type: 'bar', barWidth: 32, data: doctor.abnormalBreakdown.map(d => d.count),
      itemStyle: { borderRadius: [8, 8, 0, 0], color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#F59E0B' }, { offset: 1, color: '#FBBF24' }] } },
    }],
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-rose-50 to-transparent">
          <div className="flex items-center gap-4">
            <Avatar text={doctor.avatar} size={56} />
            <div>
              <h3 className="font-serif text-xl font-semibold text-slate-800">
                {doctor.doctorName}<span className="ml-2 text-sm font-normal text-slate-500">{doctor.title}</span>
              </h3>
              <p className="text-sm text-slate-500 mt-0.5">{doctor.storeName}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-rose-50"><div className="text-xs text-rose-600 mb-1">综合评分</div><div className="font-data text-2xl font-semibold text-slate-800">{doctor.compositeScore}</div></div>
            <div className="p-4 rounded-xl bg-emerald-50"><div className="text-xs text-emerald-600 mb-1">平均满意度</div><div className="font-data text-2xl font-semibold text-slate-800">{doctor.avgSatisfaction}</div></div>
            <div className="p-4 rounded-xl bg-amber-50"><div className="text-xs text-amber-600 mb-1">异常率</div><div className="font-data text-2xl font-semibold text-slate-800">{(doctor.abnormalRate * 100).toFixed(1)}%</div></div>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-100 p-4">
              <h4 className="font-medium text-slate-700 mb-2 text-sm">近6个月满意度趋势</h4>
              <ReactECharts option={lineOption} style={{ height: 220 }} notMerge lazyUpdate />
            </div>
            <div className="rounded-xl border border-slate-100 p-4">
              <h4 className="font-medium text-slate-700 mb-2 text-sm">异常反馈分布</h4>
              <ReactECharts option={barOption} style={{ height: 220 }} notMerge lazyUpdate />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Donut({ rate, size = 64, stroke = 7 }: { rate: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F1F5F9" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#donutGrad)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * rate} ${c}`} />
        <defs><linearGradient id="donutGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#10B981" /><stop offset="100%" stopColor="#34D399" /></linearGradient></defs>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center"><span className="font-data font-bold text-slate-800" style={{ fontSize: size * 0.22 }}>{(rate * 100).toFixed(1)}%</span></div>
    </div>
  );
}

const churnTagColor: Record<string, string> = {
  '效果不明显': 'bg-rose-50 text-rose-700',
  '价格偏高': 'bg-amber-50 text-amber-700',
  '服务体验': 'bg-violet-50 text-violet-700',
};

export default function Doctors() {
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorMetric | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const rankedDoctors = doctorList.map((d, i) => ({ ...d, _rank: i + 1 }));

  useEffect(() => {
    const el = tableRef.current;
    if (!el) return;
    const handle = (e: MouseEvent) => {
      const tr = (e.target as HTMLElement).closest('tr');
      if (!tr) return;
      const idx = Array.from(tr.parentElement?.children ?? []).indexOf(tr);
      if (idx >= 0 && idx < rankedDoctors.length) setSelectedDoctor(rankedDoctors[idx]);
    };
    el.addEventListener('click', handle);
    return () => el.removeEventListener('click', handle);
  }, [rankedDoctors]);

  const doctorColumns = [
    {
      key: 'rank', header: '排名', align: 'center' as const, className: 'w-20',
      render: (row: any) => {
        const rank = row._rank;
        const medal = medalColors[rank];
        if (medal) return <div className={`inline-flex items-center justify-center w-9 h-9 rounded-full border-2 ${medal}`}><Trophy className="w-4 h-4" /></div>;
        return <span className="font-data text-slate-500 text-sm">{rank}</span>;
      },
    },
    {
      key: 'doctor', header: '医生',
      render: (row: DoctorMetric) => (
        <div className="flex items-center gap-3">
          <Avatar text={row.avatar} />
          <div>
            <div className="font-medium text-slate-800">{row.doctorName}</div>
            <div className="text-xs text-slate-400">{row.title} · {row.storeName}</div>
          </div>
        </div>
      ),
    },
    { key: 'planCount', header: '方案开具数量', align: 'right' as const, render: (row: DoctorMetric) => <span className="font-data text-slate-700">{row.planCount}</span> },
    { key: 'avgSatisfaction', header: '满意度', align: 'right' as const, render: (row: DoctorMetric) => <span className="font-data font-medium text-emerald-600">{row.avgSatisfaction}</span> },
    {
      key: 'abnormalRate', header: '异常率', align: 'right' as const,
      render: (row: DoctorMetric) => (
        <span className={`font-data ${row.abnormalRate < 0.02 ? 'text-emerald-600' : row.abnormalRate < 0.04 ? 'text-amber-600' : 'text-red-600'}`}>
          {(row.abnormalRate * 100).toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'compositeScore', header: '综合评分', className: 'w-48',
      render: (row: DoctorMetric) => (
        <ProgressBar value={row.compositeScore} showLabel={false} color={row.compositeScore >= 95 ? 'emerald' : row.compositeScore >= 92 ? 'amber' : 'rose'} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="医生与顾问" description="医生综合排名、满意度趋势与顾问业绩表现总览" />

      <SectionCard title="医生综合排名" subtitle="按综合评分排序 · 前三名授予奖牌" className="opacity-0 animate-fade-in-up stagger-2">
        <div ref={tableRef}>
          <DataTable
            columns={doctorColumns}
            data={rankedDoctors}
            rowClassName={() => 'cursor-pointer'}
          />
        </div>
      </SectionCard>

      <SectionCard title="顾问表现榜" subtitle="回访完成率、续费业绩与客户流失原因分析" className="opacity-0 animate-fade-in-up stagger-3">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {advisorList.map((advisor, i) => (
            <div key={advisor.advisorId} className="rounded-2xl border border-slate-100 p-5 hover:shadow-card-hover transition-all duration-300 bg-white" style={{ animationDelay: `${(i + 4) * 50}ms` }}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar text={advisor.advisorName.slice(0, 1)} />
                  <div>
                    <div className="font-medium text-slate-800">{advisor.advisorName}</div>
                    <div className="text-xs text-slate-400">{advisor.storeName}</div>
                  </div>
                </div>
                <Donut rate={advisor.followCompleteRate} />
              </div>
              <div className="text-xs text-slate-500 mb-1.5">回访完成率</div>
              <div className="grid grid-cols-2 gap-3 mb-4 pt-3 border-t border-slate-50">
                <div className="rounded-lg bg-rose-50 p-3">
                  <div className="text-xs text-rose-600 mb-0.5">续费数</div>
                  <div className="font-data text-xl font-semibold text-slate-800">{advisor.renewCount}</div>
                  <div className="text-xs text-slate-400 mt-0.5">¥{(advisor.renewAmount / 10000).toFixed(1)}万</div>
                </div>
                <div className="rounded-lg bg-amber-50 p-3">
                  <div className="text-xs text-amber-600 mb-0.5">流失数</div>
                  <div className="font-data text-xl font-semibold text-slate-800">{advisor.churnCount}</div>
                  <div className="text-xs text-slate-400 mt-0.5">需关注</div>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-2">流失原因 TOP</div>
                <div className="flex flex-wrap gap-1.5">
                  {advisor.churnReasons.slice(0, 4).map(r => (
                    <span key={r.reason} className={`tag ${churnTagColor[r.reason] ?? 'bg-blue-50 text-blue-700'}`}>{r.reason} ×{r.count}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {selectedDoctor && <DoctorModal doctor={selectedDoctor} onClose={() => setSelectedDoctor(null)} />}
    </div>
  );
}

import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { Package, Layers, Boxes, Sparkles, Phone, CalendarCheck, Store, User, Clock, MessageSquare } from 'lucide-react';
import { KPICard, PageHeader, SectionCard, DataTable } from '../components/ui/DashboardComponents';
import { packageList, funnelStages, appointmentAbnormalList, storeKPIList } from '../data/mockData';
import { useAppStore } from '../store/useAppStore';

const iconMap = { single: <Package className="w-5 h-5" />, triple: <Layers className="w-5 h-5" />, quintuple: <Boxes className="w-5 h-5" />, combo: <Sparkles className="w-5 h-5" /> };
const accentMap: Record<string, 'rose' | 'emerald' | 'amber' | 'violet'> = { single: 'rose', triple: 'emerald', quintuple: 'amber', combo: 'violet' };
const typeMap: Record<string, { label: string; tag: string; row: string }> = {
  missed: { label: '爽约', tag: 'bg-red-50 text-red-600 border border-red-200', row: 'bg-red-50/30 hover:bg-red-50/50' },
  rescheduled: { label: '改期', tag: 'bg-amber-50 text-amber-600 border border-amber-200', row: 'bg-amber-50/30 hover:bg-amber-50/50' },
  overdue: { label: '超期', tag: 'bg-orange-50 text-orange-600 border border-orange-200', row: 'bg-orange-50/30 hover:bg-orange-50/50' },
};
const statusMap: Record<string, { label: string; tag: string }> = {
  pending: { label: '待跟进', tag: 'bg-slate-50 text-slate-600 border border-slate-200' },
  contacted: { label: '已联系', tag: 'bg-blue-50 text-blue-600 border border-blue-200' },
  resolved: { label: '已处理', tag: 'bg-emerald-50 text-emerald-600 border border-emerald-200' },
};

export default function Funnel() {
  const { dateRange, selectedStores } = useAppStore();

  const funnelOption = useMemo(() => {
    const stageColors = ['#E8B4B8', '#D99A9F', '#C98B8F', '#A86D71', '#8A575A'];
    return {
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          const stage = funnelStages[params.dataIndex];
          const conversion = stage.conversion;
          return `${params.name}<br/>人数：<b>${params.value.toLocaleString()}</b>${conversion !== undefined ? `<br/>转化率：<b>${(conversion * 100).toFixed(1)}%</b>` : ''}`;
        },
      },
      series: [
        {
          type: 'funnel',
          left: '10%',
          right: '10%',
          top: 40,
          bottom: 20,
          minSize: '30%',
          maxSize: '100%',
          sort: 'descending',
          gap: 4,
          label: {
            show: true,
            position: 'inside',
            formatter: (params: any) => {
              const stage = funnelStages[params.dataIndex];
              const conversion = stage.conversion;
              return `${params.name}\n${params.value.toLocaleString()}人${conversion !== undefined ? ` (${(conversion * 100).toFixed(0)}%)` : ''}`;
            },
            fontSize: 13,
            color: '#fff',
            lineHeight: 20,
          },
          labelLine: { show: false },
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 2,
          },
          emphasis: {
            label: { fontSize: 14, fontWeight: 'bold' },
          },
          data: funnelStages.map((s, i) => ({
            value: s.value,
            name: s.name,
            itemStyle: {
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 1, y2: 1,
                colorStops: [
                  { offset: 0, color: stageColors[i] },
                  { offset: 1, color: stageColors[Math.min(i + 1, stageColors.length - 1)] },
                ],
              },
            },
          })),
        },
      ],
    };
  }, []);

  const pieOption = useMemo(() => {
    return {
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => `${params.name}<br/>营收：<b>¥${params.value.toLocaleString()}</b><br/>占比：<b>${params.percent}%</b>`,
      },
      legend: {
        orient: 'vertical',
        right: 20,
        top: 'center',
        itemGap: 16,
        textStyle: { fontSize: 13, color: '#475569' },
      },
      series: [
        {
          type: 'pie',
          radius: ['45%', '72%'],
          center: ['38%', '50%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#fff',
            borderWidth: 3,
          },
          label: {
            show: true,
            formatter: '{b}\n¥{c}',
            fontSize: 12,
            color: '#334155',
            lineHeight: 18,
          },
          labelLine: { length: 12, length2: 8 },
          emphasis: {
            itemStyle: { shadowBlur: 20, shadowColor: 'rgba(201, 139, 143, 0.4)' },
            label: { fontSize: 13, fontWeight: 'bold' },
          },
          data: packageList.map((p, i) => ({
            value: p.revenue,
            name: p.name,
            itemStyle: {
              color: {
                type: 'linear',
                x: 0, y: 0, x2: 1, y2: 1,
                colorStops: [
                  { offset: 0, color: ['#F3D1D3', '#A7F3D0', '#FDE68A', '#DDD6FE'][i] },
                  { offset: 1, color: ['#C98B8F', '#10B981', '#F59E0B', '#8B5CF6'][i] },
                ],
              },
            },
          })),
        },
      ],
    };
  }, []);

  const columns = [
    { key: 'customerName', header: '客户信息', render: (row: any) => (
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-rose-gradient flex items-center justify-center text-white text-xs font-semibold shadow-sm">{row.customerName.slice(0, 1)}</div>
        <div>
          <div className="font-medium text-slate-800">{row.customerName}</div>
          <div className="text-xs text-slate-400 flex items-center gap-1"><Phone className="w-3 h-3" />{row.phone}</div>
        </div>
      </div>
    )},
    { key: 'type', header: '异常类型', align: 'center' as const, render: (row: any) => <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${typeMap[row.type].tag}`}>{typeMap[row.type].label}</span> },
    { key: 'storeName', header: '所属门店', render: (row: any) => <div className="flex items-center gap-1.5 text-slate-600"><Store className="w-3.5 h-3.5 text-slate-400" />{row.storeName}</div> },
    { key: 'packageName', header: '套餐类型', render: (row: any) => <span className="text-slate-700">{row.packageName}</span> },
    { key: 'originalDate', header: '原预约日期', render: (row: any) => <div className="flex items-center gap-1.5 text-slate-600 font-data"><CalendarCheck className="w-3.5 h-3.5 text-slate-400" />{row.originalDate}</div> },
    { key: 'advisorName', header: '跟进顾问', render: (row: any) => <div className="flex items-center gap-1.5 text-slate-600"><User className="w-3.5 h-3.5 text-slate-400" />{row.advisorName}</div> },
    { key: 'followStatus', header: '跟进状态', align: 'center' as const, render: (row: any) => (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusMap[row.followStatus].tag}`}>
        {row.followStatus === 'pending' && <Clock className="w-3 h-3 mr-1" />}
        {row.followStatus === 'contacted' && <MessageSquare className="w-3 h-3 mr-1" />}
        {statusMap[row.followStatus].label}
      </span>
    )},
  ];

  const getHeatColor = (rate: number) => {
    if (rate < 0.6) return 'bg-rose-50';
    if (rate < 0.7) return 'bg-rose-100';
    if (rate < 0.8) return 'bg-rose-200';
    return 'bg-gradient-to-r from-[#E8B4B8] to-[#C98B8F] text-white';
  };

  const crossData = storeKPIList.map((store) => {
    const single = 0.55 + Math.random() * 0.2;
    const triple = 0.45 + Math.random() * 0.2;
    const quintuple = 0.35 + Math.random() * 0.2;
    const combo = 0.25 + Math.random() * 0.2;
    const revenue = store.dealCount * store.avgPrice;
    return {
      storeName: store.storeName,
      single,
      triple,
      quintuple,
      combo,
      revenue,
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="转化漏斗与经营分析"
        description={`${dateRange.start} ~ ${dateRange.end}${selectedStores.length > 0 ? ` · 已选 ${selectedStores.length} 家门店` : ' · 全部门店'}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {packageList.map((pkg) => (
          <KPICard
            key={pkg.type}
            title={pkg.name}
            value={pkg.salesCount}
            suffix="单"
            change={(pkg.avgPrice - 3500) / 3500}
            changeLabel="客单价"
            icon={iconMap[pkg.type as keyof typeof iconMap]}
            accent={accentMap[pkg.type]}
            sparklineData={[pkg.salesCount * 0.8, pkg.salesCount * 0.92, pkg.salesCount * 0.88, pkg.salesCount * 0.95, pkg.salesCount]}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <SectionCard
          title="客户转化漏斗"
          subtitle="咨询 → 预约 → 到店 → 开疗 → 完疗 全链路转化分析"
          className="lg:col-span-3"
          bodyClassName="pt-4"
        >
          <ReactECharts
            option={funnelOption}
            style={{ height: 380 }}
            notMerge
          />
        </SectionCard>

        <SectionCard
          title="套餐营收分布"
          subtitle="各套餐类型营收占比"
          className="lg:col-span-2"
          bodyClassName="pt-4"
        >
          <ReactECharts
            option={pieOption}
            style={{ height: 380 }}
            notMerge
          />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard
          title="套餐×门店交叉分析"
          subtitle="查看不同套餐在各门店的成交率、开疗率、完疗率和营收贡献，快速定位短板"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-3 font-semibold text-slate-600">门店</th>
                  <th className="text-center py-3 px-3 font-semibold text-slate-600">单次体验成交率</th>
                  <th className="text-center py-3 px-3 font-semibold text-slate-600">三次卡成交率</th>
                  <th className="text-center py-3 px-3 font-semibold text-slate-600">五次卡成交率</th>
                  <th className="text-center py-3 px-3 font-semibold text-slate-600">联合项目成交率</th>
                  <th className="text-right py-3 px-3 font-semibold text-slate-600">该店总营收</th>
                </tr>
              </thead>
              <tbody>
                {crossData.map((row, idx) => (
                  <tr key={idx} className="border-b border-slate-100 last:border-0">
                    <td className="py-2.5 px-3 font-medium text-slate-700">{row.storeName}</td>
                    <td className={`text-center py-2.5 px-3 font-medium rounded ${getHeatColor(row.single)}`}>{(row.single * 100).toFixed(1)}%</td>
                    <td className={`text-center py-2.5 px-3 font-medium rounded ${getHeatColor(row.triple)}`}>{(row.triple * 100).toFixed(1)}%</td>
                    <td className={`text-center py-2.5 px-3 font-medium rounded ${getHeatColor(row.quintuple)}`}>{(row.quintuple * 100).toFixed(1)}%</td>
                    <td className={`text-center py-2.5 px-3 font-medium rounded ${getHeatColor(row.combo)}`}>{(row.combo * 100).toFixed(1)}%</td>
                    <td className="text-right py-2.5 px-3 font-mono text-slate-700">¥{(row.revenue / 10000).toFixed(1)}万</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="预约异常名单"
          subtitle={`共 ${appointmentAbnormalList.length} 条异常记录 · 爽约标记红色 / 改期标记黄色 / 超期标记橙色`}
          right={
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-red-50 text-red-600">
                <span className="w-2 h-2 rounded-full bg-red-400" />爽约
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-50 text-amber-600">
                <span className="w-2 h-2 rounded-full bg-amber-400" />改期
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-orange-50 text-orange-600">
                <span className="w-2 h-2 rounded-full bg-orange-400" />超期
              </span>
            </div>
          }
        >
          <DataTable columns={columns} data={appointmentAbnormalList} rowClassName={(row) => typeMap[row.type]?.row || ''} />
        </SectionCard>
      </div>
    </div>
  );
}

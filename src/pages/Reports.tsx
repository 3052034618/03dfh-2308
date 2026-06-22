import { useState, useMemo } from 'react';
import { PageHeader, SectionCard, ProgressBar, DataTable } from '@/components/ui/DashboardComponents';
import { storeKPIList, generateWeeklyReport, storeComparisonData, appointmentAbnormalList, riskList } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { FileText, FileSpreadsheet, Download, Clock, CheckCircle2, AlertTriangle, PhoneOff } from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import type { WeeklyReport, StoreComparisonRow, AppointmentAbnormal, RiskItem } from '@/types';

type MetricKey = keyof StoreComparisonRow;

const EXPORT_METRICS: { key: MetricKey; label: string }[] = [
  { key: 'consultationCount', label: '咨询量' },
  { key: 'dealCount', label: '成交量' },
  { key: 'startRate', label: '开疗率' },
  { key: 'completeRate', label: '完疗率' },
  { key: 'avgPrice', label: '客单价' },
  { key: 'revenue', label: '营收' },
  { key: 'renewRate', label: '续卡率' },
  { key: 'customerSatisfaction', label: '满意度' },
];

const EXPORT_HISTORY = [
  { id: 'h1', fileName: '门店周报_上海静安旗舰院_2026W25.xlsx', type: '周报', storeName: '上海静安旗舰院', exportedAt: '2026-06-20 14:32', size: '48KB', status: 'success' },
  { id: 'h2', fileName: '门店对比表_全部门店_20260620.xlsx', type: '对比表', storeName: '全部门店', exportedAt: '2026-06-20 10:15', size: '32KB', status: 'success' },
  { id: 'h3', fileName: '门店周报_北京朝阳旗舰店_2026W24.xlsx', type: '周报', storeName: '北京朝阳旗舰店', exportedAt: '2026-06-13 16:48', size: '52KB', status: 'success' },
  { id: 'h4', fileName: '门店对比表_全部门店_20260613.xlsx', type: '对比表', storeName: '全部门店', exportedAt: '2026-06-13 09:22', size: '30KB', status: 'success' },
];

export default function Reports() {
  const { currentUser } = useAppStore();
  const [selectedStore, setSelectedStore] = useState(storeKPIList[0].storeName);
  const [weeklyReport, setWeeklyReport] = useState<WeeklyReport | null>(null);
  const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>(EXPORT_METRICS.map((m) => m.key));

  const storeAbnormalList = useMemo<AppointmentAbnormal[]>(
    () => appointmentAbnormalList.filter((a) => a.storeName === selectedStore),
    [selectedStore]
  );
  const storeRiskList = useMemo<RiskItem[]>(
    () => riskList.filter((r) => r.storeName === selectedStore && !r.resolved),
    [selectedStore]
  );

  const handleGenerateReport = () => {
    const report = generateWeeklyReport(selectedStore);
    setWeeklyReport(report);
  };

  const toggleMetric = (key: MetricKey) => {
    setSelectedMetrics((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleExportWeeklyReport = () => {
    if (!weeklyReport) return;
    const wb = XLSX.utils.book_new();
    const summaryData = [
      ['门店', weeklyReport.storeName],
      ['周期', weeklyReport.period],
      ['生成时间', weeklyReport.generatedAt],
      [],
      ['本周亮点'],
      ...weeklyReport.highlights.map((h) => [h]),
      [],
      ['存在问题'],
      ...weeklyReport.problems.map((p) => [p]),
      [],
      ['改进建议'],
      ...weeklyReport.suggestions.map((s) => [s]),
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, ws1, '总结');

    const staffData = [
      ['姓名', '岗位', '排班工时', '实际工时', '效率'],
      ...weeklyReport.staffEfficiency.map((s) => [s.name, s.role, s.scheduledHours, s.actualHours, `${(s.efficiency * 100).toFixed(1)}%`]),
    ];
    const ws2 = XLSX.utils.aoa_to_sheet(staffData);
    XLSX.utils.book_append_sheet(wb, ws2, '排班效率');

    const equipData = [
      ['仪器名称', '总可用工时', '实际使用工时', '利用率'],
      ...weeklyReport.equipmentUsage.map((e) => [e.name, e.totalHours, e.usedHours, `${(e.utilization * 100).toFixed(1)}%`]),
    ];
    const ws3 = XLSX.utils.aoa_to_sheet(equipData);
    XLSX.utils.book_append_sheet(wb, ws3, '仪器利用率');

    const abnormalTypeMap: Record<string, string> = { missed: '爽约', rescheduled: '改期', overdue: '超期' };
    const followStatusMap: Record<string, string> = { pending: '待跟进', contacted: '已联系', resolved: '已处理' };
    const abnormalSheetData = [
      ['客户姓名', '电话', '异常类型', '套餐类型', '原预约日期', '跟进顾问', '跟进状态'],
      ...storeAbnormalList.map((a) => [
        a.customerName,
        a.phone,
        abnormalTypeMap[a.type] || a.type,
        a.packageName,
        a.originalDate,
        a.advisorName,
        followStatusMap[a.followStatus] || a.followStatus,
      ]),
    ];
    const ws4 = XLSX.utils.aoa_to_sheet(abnormalSheetData);
    XLSX.utils.book_append_sheet(wb, ws4, '异常客户');

    const riskTypeMap: Record<string, string> = { interval: '治疗间隔过长', complaint: '术后投诉', photo_missing: '照片缺失', overdue: '超期未做' };
    const riskLevelMap: Record<string, string> = { high: '高', medium: '中', low: '低' };
    const riskSheetData = [
      ['风险类型', '等级', '客户姓名', '描述', '发生日期', '处理人', '是否已解决'],
      ...storeRiskList.map((r) => [
        riskTypeMap[r.type] || r.type,
        riskLevelMap[r.level] || r.level,
        r.customerName,
        r.description,
        r.date,
        r.handler || '-',
        r.resolved ? '是' : '否',
      ]),
    ];
    const ws5 = XLSX.utils.aoa_to_sheet(riskSheetData);
    XLSX.utils.book_append_sheet(wb, ws5, '风险预警');

    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([out], { type: 'application/octet-stream' }), `门店周报_${weeklyReport.storeName}_${Date.now()}.xlsx`);
  };

  const handleExportComparison = () => {
    const wb = XLSX.utils.book_new();
    const header = ['门店', '城市', ...EXPORT_METRICS.filter((m) => selectedMetrics.includes(m.key)).map((m) => m.label)];
    const rows = storeComparisonData.map((row) => {
      const r: (string | number)[] = [row.storeName, row.city];
      EXPORT_METRICS.forEach((m) => {
        if (selectedMetrics.includes(m.key)) {
          const v = row[m.key];
          if (m.key.endsWith('Rate') || m.key === 'customerSatisfaction') {
            r.push(m.key === 'customerSatisfaction' ? (v as number).toFixed(2) : `${((v as number) * 100).toFixed(1)}%`);
          } else if (m.key === 'avgPrice' || m.key === 'revenue') {
            r.push((v as number).toLocaleString());
          } else {
            r.push(v);
          }
        }
      });
      return r;
    });
    const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
    XLSX.utils.book_append_sheet(wb, ws, '门店对比');
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([out], { type: 'application/octet-stream' }), `门店对比表_${Date.now()}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="数据报表中心"
        description={`${currentUser.name}，欢迎使用经营分析报表系统`}
        rightContent={<span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3.5 h-3.5" />最近更新：刚刚</span>}
      />

      <SectionCard
        title="周报生成"
        subtitle="选择门店生成经营周报，支持亮点、问题、建议、排班效率与仪器利用率分析"
        right={
          <div className="flex items-center gap-3">
            <select
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-200 bg-white"
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
            >
              {storeKPIList.map((s) => (
                <option key={s.storeId} value={s.storeName}>{s.storeName}</option>
              ))}
            </select>
            <button
              onClick={handleGenerateReport}
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-rose-400 to-rose-600 rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />生成周报
            </button>
            {weeklyReport && (
              <button
                onClick={handleExportWeeklyReport}
                className="px-4 py-2 text-sm font-medium text-rose-600 border border-rose-200 bg-rose-50 rounded-lg hover:bg-rose-100 transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />导出
              </button>
            )}
          </div>
        }
      >
        {!weeklyReport ? (
          <div className="text-center py-16 text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="text-sm">点击"生成周报"按钮查看门店经营分析</p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border-l-4 border-emerald-500 bg-emerald-50/50">
                <h4 className="text-sm font-semibold text-emerald-700 mb-2">本周亮点</h4>
                <ul className="space-y-1.5">
                  {weeklyReport.highlights.map((h, i) => (
                    <li key={i} className="text-xs text-emerald-600 leading-relaxed">• {h}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl border-l-4 border-rose-500 bg-rose-50/50">
                <h4 className="text-sm font-semibold text-rose-700 mb-2">存在问题</h4>
                <ul className="space-y-1.5">
                  {weeklyReport.problems.map((p, i) => (
                    <li key={i} className="text-xs text-rose-600 leading-relaxed">• {p}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl border-l-4 border-blue-500 bg-blue-50/50">
                <h4 className="text-sm font-semibold text-blue-700 mb-2">改进建议</h4>
                <ul className="space-y-1.5">
                  {weeklyReport.suggestions.map((s, i) => (
                    <li key={i} className="text-xs text-blue-600 leading-relaxed">• {s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-3">排班效率</h4>
                <div className="space-y-3">
                  {weeklyReport.staffEfficiency.map((s, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <div>
                          <span className="text-sm font-medium text-slate-700">{s.name}</span>
                          <span className="text-xs text-slate-400 ml-2">{s.role}</span>
                        </div>
                        <span className="text-xs text-slate-500">{s.actualHours}/{s.scheduledHours}h</span>
                      </div>
                      <ProgressBar value={s.efficiency * 100} color="violet" showLabel={false} height={6} />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-3">仪器利用率</h4>
                <div className="space-y-3">
                  {weeklyReport.equipmentUsage.map((e, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-slate-700">{e.name}</span>
                        <span className="text-xs text-slate-500">{e.usedHours}/{e.totalHours}h</span>
                      </div>
                      <ProgressBar value={e.utilization * 100} color="emerald" showLabel={false} height={6} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5 pt-2">
              <div className="rounded-2xl border border-slate-100 overflow-hidden">
                <div className="px-4 py-3 bg-amber-50/60 border-b border-slate-100 flex items-center gap-2">
                  <PhoneOff className="w-4 h-4 text-amber-600" />
                  <h4 className="text-sm font-semibold text-slate-700">关键异常客户</h4>
                  <span className="ml-auto text-xs text-amber-700 font-medium bg-amber-100 px-2 py-0.5 rounded-full">{storeAbnormalList.length}</span>
                </div>
                <div className="max-h-56 overflow-y-auto">
                  {storeAbnormalList.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-8">本周无预约异常</p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50/70">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">客户</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">异常</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">顾问</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">状态</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {storeAbnormalList.map((a) => (
                          <tr key={a.id} className="hover:bg-slate-50/50">
                            <td className="px-3 py-2">
                              <div className="font-medium text-slate-700 text-xs">{a.customerName}</div>
                              <div className="text-[11px] text-slate-400">{a.phone}</div>
                            </td>
                            <td className="px-3 py-2">
                              <span className={`tag ${a.type === 'missed' ? 'bg-red-50 text-red-600' : a.type === 'rescheduled' ? 'bg-amber-50 text-amber-600' : 'bg-orange-50 text-orange-600'}`}>
                                {a.type === 'missed' ? '爽约' : a.type === 'rescheduled' ? '改期' : '超期'}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-xs text-slate-600">{a.advisorName}</td>
                            <td className="px-3 py-2">
                              <span className={`text-[11px] ${a.followStatus === 'pending' ? 'text-red-600' : a.followStatus === 'contacted' ? 'text-amber-600' : 'text-emerald-600'}`}>
                                {a.followStatus === 'pending' ? '待跟进' : a.followStatus === 'contacted' ? '已联系' : '已处理'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 overflow-hidden">
                <div className="px-4 py-3 bg-red-50/60 border-b border-slate-100 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <h4 className="text-sm font-semibold text-slate-700">风险客户预警</h4>
                  <span className="ml-auto text-xs text-red-700 font-medium bg-red-100 px-2 py-0.5 rounded-full">{storeRiskList.length}</span>
                </div>
                <div className="max-h-56 overflow-y-auto">
                  {storeRiskList.length === 0 ? (
                    <p className="text-center text-xs text-slate-400 py-8">本周无新增风险</p>
                  ) : (
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50/70">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">客户</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">类型</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">等级</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-slate-500">描述</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {storeRiskList.map((r) => (
                          <tr key={r.riskId} className="hover:bg-slate-50/50">
                            <td className="px-3 py-2 font-medium text-slate-700 text-xs">{r.customerName}</td>
                            <td className="px-3 py-2 text-xs text-slate-600">
                              {r.type === 'interval' ? '治疗间隔过长' : r.type === 'complaint' ? '术后投诉' : r.type === 'photo_missing' ? '照片缺失' : '超期未做'}
                            </td>
                            <td className="px-3 py-2">
                              <span className={`tag ${r.level === 'high' ? 'bg-red-50 text-red-600' : r.level === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                {r.level === 'high' ? '高' : r.level === 'medium' ? '中' : '低'}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-[11px] text-slate-500 max-w-[180px] truncate">{r.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="门店对比表导出"
        subtitle="勾选需要对比的指标，一键导出全部门店Excel对比分析表"
        right={
          <button
            onClick={handleExportComparison}
            disabled={selectedMetrics.length === 0}
            className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-violet-400 to-violet-600 rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileSpreadsheet className="w-4 h-4" />导出Excel
          </button>
        }
      >
        <div className="grid grid-cols-4 gap-4">
          {EXPORT_METRICS.map((m) => (
            <label key={m.key} className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={selectedMetrics.includes(m.key)}
                onChange={() => toggleMetric(m.key)}
                className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-200"
              />
              <span className="text-sm text-slate-700">{m.label}</span>
            </label>
          ))}
        </div>
        <div className="mt-5 pt-5 border-t border-slate-100">
          <p className="text-xs text-slate-500 mb-3">已选择 {selectedMetrics.length} 项指标，将导出 {storeComparisonData.length} 家门店数据</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-500">门店</th>
                  {EXPORT_METRICS.filter((m) => selectedMetrics.includes(m.key)).map((m) => (
                    <th key={m.key} className="px-3 py-2.5 text-right text-xs font-semibold text-slate-500">{m.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {storeComparisonData.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/60">
                    <td className="px-3 py-3 text-slate-700 font-medium">{row.storeName}</td>
                    {EXPORT_METRICS.filter((m) => selectedMetrics.includes(m.key)).map((m) => {
                      const v = row[m.key] as number;
                      const isRate = m.key.endsWith('Rate');
                      return (
                        <td key={m.key} className="px-3 py-3 text-right font-data text-slate-600">
                          {isRate ? `${(v * 100).toFixed(1)}%` : m.key === 'customerSatisfaction' ? v.toFixed(2) : m.key === 'avgPrice' || m.key === 'revenue' ? v.toLocaleString() : v}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="导出历史记录" subtitle="最近30天内的报表导出记录">
        <DataTable
          columns={[
            { key: 'fileName', header: '文件名', render: (r) => <span className="flex items-center gap-2 text-slate-700 font-medium">{r.type === '周报' ? <FileText className="w-4 h-4 text-rose-500" /> : <FileSpreadsheet className="w-4 h-4 text-violet-500" />}{r.fileName}</span> },
            { key: 'type', header: '类型' },
            { key: 'storeName', header: '门店' },
            { key: 'exportedAt', header: '导出时间', render: (r) => <span className="text-slate-500 text-xs flex items-center gap-1"><Clock className="w-3 h-3" />{r.exportedAt}</span> },
            { key: 'size', header: '文件大小' },
            { key: 'status', header: '状态', render: () => <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-600"><CheckCircle2 className="w-3 h-3" />成功</span> },
            { key: 'action', header: '操作', align: 'right', render: () => <button className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 ml-auto"><Download className="w-3 h-3" />重新下载</button> },
          ]}
          data={EXPORT_HISTORY}
        />
      </SectionCard>
    </div>
  );
}

import { utils, writeFile } from 'xlsx';
import { saveAs } from 'file-saver';
import type { StoreComparisonRow, WeeklyReport } from '../types';

export function exportStoreComparisonToExcel(data: StoreComparisonRow[]) {
  const headers = [
    '门店名称',
    '城市',
    '咨询量',
    '成交量',
    '成交率',
    '开疗率',
    '完疗率',
    '客单价',
    '营收',
    '续卡率',
    '满意度',
  ];

  const rows = data.map((row) => [
    row.storeName,
    row.city,
    row.consultationCount,
    row.dealCount,
    `${(row.dealRate * 100).toFixed(1)}%`,
    `${(row.startRate * 100).toFixed(1)}%`,
    `${(row.completeRate * 100).toFixed(1)}%`,
    `¥${row.avgPrice.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    `¥${row.revenue.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    `${(row.renewRate * 100).toFixed(1)}%`,
    `${(row.customerSatisfaction * 100).toFixed(1)}%`,
  ]);

  const wsData = [headers, ...rows];
  const ws = utils.aoa_to_sheet(wsData);

  const colWidths = [
    { wch: 16 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 14 },
    { wch: 18 },
    { wch: 10 },
    { wch: 10 },
  ];
  ws['!cols'] = colWidths;

  const wb = utils.book_new();
  utils.book_append_sheet(wb, ws, '门店对比');

  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const filename = `门店对比表_${yyyy}${mm}${dd}.xlsx`;

  const excelBuffer = writeFile(wb, filename, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, filename);
}

export function generateWeeklyReportHTML(report: WeeklyReport): string {
  const staffRows = report.staffEfficiency
    .map(
      (s) => `
      <tr>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;">${s.name}</td>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;">${s.role}</td>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;text-align:right;">${s.scheduledHours}h</td>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;text-align:right;">${s.actualHours}h</td>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;text-align:right;">${(s.efficiency * 100).toFixed(1)}%</td>
      </tr>`
    )
    .join('');

  const equipmentRows = report.equipmentUsage
    .map(
      (e) => `
      <tr>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;">${e.name}</td>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;text-align:right;">${e.totalHours}h</td>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;text-align:right;">${e.usedHours}h</td>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;text-align:right;">${(e.utilization * 100).toFixed(1)}%</td>
      </tr>`
    )
    .join('');

  const highlights = report.highlights.map((h) => `<li style="margin:6px 0;color:#1e293b;">${h}</li>`).join('');
  const problems = report.problems.map((p) => `<li style="margin:6px 0;color:#991b1b;">${p}</li>`).join('');
  const suggestions = report.suggestions.map((s) => `<li style="margin:6px 0;color:#166534;">${s}</li>`).join('');

  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>周报 - ${report.storeName}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; max-width: 960px; margin: 0 auto; padding: 32px; color: #0f172a; }
    h1 { font-size: 24px; margin: 0 0 8px; color: #0f172a; }
    .meta { color: #64748b; font-size: 14px; margin-bottom: 32px; }
    h2 { font-size: 18px; margin: 28px 0 12px; padding-bottom: 8px; border-bottom: 2px solid #f43f5e; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; }
    th { background: #f1f5f9; padding: 10px 12px; border: 1px solid #e2e8f0; text-align: left; font-weight: 600; font-size: 14px; }
    td { font-size: 14px; }
    ul { padding-left: 20px; margin: 8px 0; }
    .section { margin-bottom: 24px; }
    .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; font-weight: 500; }
    .badge-highlight { background: #fef3c7; color: #92400e; }
    .badge-problem { background: #fee2e2; color: #991b1b; }
    .badge-suggestion { background: #dcfce7; color: #166534; }
  </style>
</head>
<body>
  <h1>${report.storeName} 周报</h1>
  <div class="meta">
    <div>统计周期：${report.period}</div>
    <div>生成时间：${report.generatedAt}</div>
  </div>

  <div class="section">
    <h2><span class="badge badge-highlight">亮点</span> 本周亮点</h2>
    <ul>${highlights || '<li style="color:#94a3b8;">暂无</li>'}</ul>
  </div>

  <div class="section">
    <h2>人员效率</h2>
    <table>
      <thead>
        <tr><th>姓名</th><th>角色</th><th>排班时长</th><th>实际时长</th><th>效率</th></tr>
      </thead>
      <tbody>${staffRows}</tbody>
    </table>
  </div>

  <div class="section">
    <h2>设备利用率</h2>
    <table>
      <thead>
        <tr><th>设备名称</th><th>总可用时长</th><th>实际使用</th><th>利用率</th></tr>
      </thead>
      <tbody>${equipmentRows}</tbody>
    </table>
  </div>

  <div class="section">
    <h2><span class="badge badge-problem">问题</span> 存在问题</h2>
    <ul>${problems || '<li style="color:#94a3b8;">暂无</li>'}</ul>
  </div>

  <div class="section">
    <h2><span class="badge badge-suggestion">建议</span> 改进建议</h2>
    <ul>${suggestions || '<li style="color:#94a3b8;">暂无</li>'}</ul>
  </div>
</body>
</html>`;
}

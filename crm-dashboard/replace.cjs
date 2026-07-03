const fs = require('fs');
let c = fs.readFileSync('src/App.jsx', 'utf-8');

c = c.replace(
  /LineChart, Line\r?\n\} from "recharts";/,
  'LineChart, Line, ComposedChart\n} from "recharts";'
);

const oldSourceBar = /function SourceBar\(\{[^\}]+\}\) \{[\s\S]*?(?=\/\/ ── Scrolling ticker ──────────────────────────────────────────────)/;
const newFinancial = `function FinancialOverview({ data, onMaximize, isMaximized }) {
  const finData = data.map(d => ({
    month: d.month,
    revenue: d.converted * 1250,
    cost: d.leads * 15,
    profit: (d.converted * 1250) - (d.leads * 15)
  }));

  return (
    <div className="chart-panel" style={{ height: isMaximized ? "100%" : undefined, display: isMaximized ? "flex" : undefined, flexDirection: isMaximized ? "column" : undefined }}>
      <div className="panel-header">
        <div className="panel-title">Financial Overview (Est.)</div>
        <div className="chart-toggle-group">
          {onMaximize && <button onClick={onMaximize} className="chart-toggle-btn" title="Maximize">⤢</button>}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={isMaximized ? "100%" : 200} style={{ flex: isMaximized ? 1 : undefined, minHeight: isMaximized ? 0 : undefined }}>
        <ComposedChart data={finData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.07)" />
          <XAxis dataKey="month" tick={{ fill: "#1f2937", fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#1f2937", fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} tickFormatter={v => \`$\${v/1000}k\`} />
          <Tooltip
            contentStyle={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8 }}
            labelStyle={{ color: "var(--cyan)" }}
            itemStyle={{ color: "var(--text)" }}
            formatter={(value) => \`$\${value.toLocaleString()}\`}
          />
          <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Line type="monotone" dataKey="profit" name="Net Profit" stroke="#0ea5e9" strokeWidth={3} activeDot={{ r: 8 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

`;

c = c.replace(oldSourceBar, newFinancial);
c = c.replace('const WrappedSourceBar = withMaximize(SourceBar);', 'const WrappedFinancialOverview = withMaximize(FinancialOverview);');
c = c.replace(/<WrappedSourceBar[\s\S]*?\/>/, '<WrappedFinancialOverview data={dashboard.monthlyTrend} />');

fs.writeFileSync('src/App.jsx', c);

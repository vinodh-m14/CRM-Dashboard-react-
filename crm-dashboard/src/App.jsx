import { useState, useEffect, useRef, useMemo } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area, Treemap, RadialBarChart, RadialBar,
  LineChart, Line, ComposedChart
} from "recharts";
import {
  meta, sourceData, courseData, statusData,
  monthlyTrend, conversionFunnel
} from "./data";
import { generateMockLeads } from "./mockLeads";
import "./App.css";

const mockLeads = generateMockLeads(10257);


function withMaximize(WrappedComponent) {
  return function MaximizableChart(props) {
    const [isMaximized, setIsMaximized] = useState(false);
    return (
      <>
        {isMaximized && (
          <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.85)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }} onClick={() => setIsMaximized(false)}>
            <div className="maximized-content" style={{ width: '90%', height: '85%', background: 'var(--bg)', borderRadius: '16px', position: 'relative', padding: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
              <button onClick={() => setIsMaximized(false)} style={{ position: 'absolute', top: '15px', right: '20px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', zIndex: 99999, color: 'var(--text)' }}>✕</button>
              <div style={{ width: '100%', height: '100%', pointerEvents: 'auto' }}>
                <WrappedComponent {...props} isMaximized={true} />
              </div>
            </div>
          </div>
        )}
        <WrappedComponent {...props} onMaximize={() => setIsMaximized(true)} />
      </>
    );
  };
}

// ── Animated counter ──────────────────────────────────────────────
function Counter({ end, duration = 1.5 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let startTime;
    let animId;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const prog = Math.min((timestamp - startTime) / (duration * 1000), 1);
      setCount(Math.floor(prog * end));
      if (prog < 1) animId = requestAnimationFrame(step);
    };
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [end, duration]);
  return <>{count.toLocaleString()}</>;
}

// ── KpiCard ───────────────────────────────────────────────────────
function KpiCard({ label, value, sub, color, icon }) {
  return (
    <div className="kpi-card" style={{ background: color, "--glow": color }}>
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-value"><Counter end={value} /></div>
      <div className="kpi-label">{label}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

// ── Custom tooltip ──────────────────────────────────────────────
function NeonTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const color = payload[0].payload.color || "#1a56db";
  return (
    <div className="neon-tooltip">
      <div style={{ color, fontWeight: 700, fontSize: 11, marginBottom: 3 }}>
        {payload[0].name || payload[0].payload.name}
      </div>
      <div style={{ color: "#111827", fontSize: 20, fontWeight: 800, fontFamily: "Poppins, sans-serif" }}>
        {(payload[0].value || 0).toLocaleString()}
      </div>
    </div>
  );
}

// ── Donut with center label ─────────────────────────────────────
function NeonDonut({ data, title, cx = "50%", cy = "50%", radius = [55, 80], selectedItem, onSelectItem, onMaximize, isMaximized }) {
  const [chartType, setChartType] = useState("donut");
  const [active, setActive] = useState(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const highlighted = active ?? data[0];

  const nameMatch = (name1, name2) => {
    if (!name1 || !name2) return false;
    return name1.split("\n")[0].trim() === name2.split("\n")[0].trim();
  };

  return (
    <div className="chart-panel" style={{ height: isMaximized ? "100%" : undefined, display: isMaximized ? "flex" : undefined, flexDirection: isMaximized ? "column" : undefined }}>
      <div className="panel-header">
        <div className="panel-title">{title}</div>
        <div className="chart-toggle-group">
          {onMaximize && <button onClick={onMaximize} className="chart-toggle-btn" title="Maximize">⤢</button>}
          <button
            onClick={() => setChartType("donut")}
            className={`chart-toggle-btn ${chartType === "donut" ? "active" : ""}`}
          >
            Donut
          </button>
          <button
            onClick={() => setChartType("bar")}
            className={`chart-toggle-btn ${chartType === "bar" ? "active" : ""}`}
          >
            Bar
          </button>
        </div>
      </div>

      {chartType === "donut" ? (
        <div style={{ position: "relative", flex: isMaximized ? 1 : undefined, height: isMaximized ? "100%" : 220, minHeight: isMaximized ? 0 : undefined }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx={cx} cy={cy}
                innerRadius={radius[0]}
                outerRadius={radius[1]}
                paddingAngle={2}
                dataKey="value"
                onClick={(d) => onSelectItem && onSelectItem(d.name)}
                style={{ cursor: "pointer" }}
                onMouseEnter={(_, index) => setActive(data[index])}
                onMouseLeave={() => setActive(null)}
              >
                {data.map((d, i) => {
                  const isSelected = selectedItem && nameMatch(d.name, selectedItem);
                  const isDimmed = selectedItem && !isSelected;
                  return (
                    <Cell 
                      key={i} 
                      fill={d.color} 
                      opacity={isDimmed ? 0.3 : 1}
                      stroke={isSelected ? d.color : "transparent"}
                      strokeWidth={isSelected ? 3 : 0}
                      style={{ filter: isSelected ? `drop-shadow(0 0 10px ${d.color})` : 'none' }}
                    />
                  );
                })}
              </Pie>
              <Tooltip content={<NeonTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center">
            <div className="donut-center-val" style={{ color: highlighted.color }}>
              {highlighted.value.toLocaleString()}
            </div>
            <div className="donut-center-label">{highlighted.name.split("\n")[0]}</div>
          </div>
        </div>
      ) : (
        <div style={{ flex: isMaximized ? 1 : undefined, height: isMaximized ? "100%" : 220, minHeight: isMaximized ? 0 : undefined }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.07)" />
              <XAxis dataKey="name" tick={{ fill: "#374151", fontSize: 9, fontWeight: 600 }} 
                tickFormatter={v => {
                  const clean = v.split("\n")[0].trim();
                  if (clean === "AI-Integrated Data Analytics (Power BI, Python, SQL, VBA)") return "AI Data";
                  if (clean === "AI-Integrated Data Analytics") return "AI Data";
                  if (clean === "AI Business Automation + Digital Marketing") return "AI Auto";
                  return clean.length > 8 ? clean.slice(0, 7) + ".." : clean;
                }}
                axisLine={false} tickLine={false}
              />
              <YAxis tick={{ fill: "#374151", fontSize: 9, fontWeight: 600 }} axisLine={false} tickLine={false} />
              <Tooltip content={<NeonTooltip />} />
              <Bar
                dataKey="value"
                radius={[5, 5, 0, 0]}
                onClick={(d) => onSelectItem && onSelectItem(d.name)}
                style={{ cursor: "pointer" }}
                label={{ position: "top", fill: "#111827", fontSize: 9, fontWeight: 800, formatter: v => v.toLocaleString() }}
              >
                {data.map((d, i) => {
                  const isSelected = selectedItem && nameMatch(d.name, selectedItem);
                  const isDimmed = selectedItem && !isSelected;
                  return (
                    <Cell key={i} fill={d.color} opacity={isDimmed ? 0.3 : 1} />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Legend */}
      <div className="donut-legend" style={{ maxHeight: "200px", overflowY: "auto", paddingRight: "4px" }}>
        {data.map((d, i) => {
          const isSelected = selectedItem && nameMatch(d.name, selectedItem);
          const isDimmed = selectedItem && !isSelected;
          return (
            <div key={i} className={`legend-row ${isSelected ? "selected-filter" : ""}`}
              onClick={() => onSelectItem && onSelectItem(d.name)}
              onMouseEnter={() => setActive(d)}
              onMouseLeave={() => setActive(null)}
              style={{
                opacity: isDimmed ? (active === d ? 0.8 : 0.4) : 1,
                background: isSelected ? `${d.color}18` : undefined,
                outline: isSelected ? `1.5px solid ${d.color}66` : undefined,
              }}
            >
              <span className="legend-dot" style={{ background: d.color }} />
              <span className="legend-name">{d.name.split("\n")[0]}</span>
              <span className="legend-val" style={{ color: d.color }}>{d.value.toLocaleString()}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Interactive Treemap for Sources ──────────────────────────────
function NeonHorizontalBar({ data, title, selectedItem, onSelectItem, onMaximize, isMaximized }) {
  const [chartType, setChartType] = useState("bar");
  const chartData = data;

  const nameMatch = (name1, name2) => {
    if (!name1 || !name2) return false;
    return name1.split("\n")[0].trim() === name2.split("\n")[0].trim();
  };

  const nameFormatter = (v) => {
    const clean = v.split("\n")[0].trim();
    if (clean === "Facebook / Meta") return "Facebook";
    if (clean === "Facebook / Meta Ads") return "FB Ads";
    if (clean === "Inbound Call") return "Inbound";
    if (clean.length > 12) return clean.slice(0, 10) + "..";
    return clean;
  };

  return (
    <div className="chart-panel" style={{ height: isMaximized ? "100%" : undefined, display: isMaximized ? "flex" : undefined, flexDirection: isMaximized ? "column" : undefined }}>
      <div className="panel-header">
        <div className="panel-title">{title}</div>
        <div className="chart-toggle-group">
          {onMaximize && <button onClick={onMaximize} className="chart-toggle-btn" title="Maximize">⤢</button>}
          <button
            onClick={() => setChartType("bar")}
            className={`chart-toggle-btn ${chartType === "bar" ? "active" : ""}`}
          >
            Bar
          </button>
          <button
            onClick={() => setChartType("area")}
            className={`chart-toggle-btn ${chartType === "area" ? "active" : ""}`}
          >
            Area
          </button>
        </div>
      </div>

      <div style={{ flex: isMaximized ? 1 : undefined, height: isMaximized ? "100%" : 220, minHeight: isMaximized ? 0 : undefined }}>
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 35, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.07)" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" tick={{ fill: "#374151", fontSize: 9, fontWeight: 600 }} width={75} tickFormatter={nameFormatter} axisLine={false} tickLine={false} />
              <Tooltip content={<NeonTooltip />} />
              <Bar dataKey="value" barSize={12} radius={[0, 4, 4, 0]} onClick={(d) => onSelectItem && onSelectItem(d.name)} style={{ cursor: "pointer" }}>
                {chartData.map((d, i) => {
                  const isSelected = selectedItem && nameMatch(d.name, selectedItem);
                  const isDimmed = selectedItem && !isSelected;
                  return (
                    <Cell 
                      key={i} 
                      fill={d.color} 
                      opacity={isDimmed ? 0.3 : 1}
                      stroke={isSelected ? d.color : "transparent"}
                      strokeWidth={isSelected ? 2 : 0}
                      style={{ filter: isSelected ? `drop-shadow(0 0 8px ${d.color})` : 'none' }}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.07)" />
              <XAxis dataKey="name" tick={{ fill: "#374151", fontSize: 9, fontWeight: 600 }} tickFormatter={nameFormatter} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#374151", fontSize: 9, fontWeight: 600 }} axisLine={false} tickLine={false} />
              <Tooltip content={<NeonTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} fill="#3b82f6" fillOpacity={0.2} activeDot={{ r: 6, fill: "#3b82f6" }} />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ── Radial Bar for Employees ──────────────────────────────────────
function NeonRadialBar({ data, title, selectedItem, onSelectItem, onMaximize, isMaximized }) {
  const chartData = data.map((d) => ({
    ...d,
    fill: d.color
  })).reverse();

  return (
    <div className="chart-panel" style={{ height: isMaximized ? "100%" : undefined, display: isMaximized ? "flex" : undefined, flexDirection: isMaximized ? "column" : undefined }}>
      <div className="panel-header">
        <div className="panel-title">{title}</div>
        <div className="chart-toggle-group">
          {onMaximize && <button onClick={onMaximize} className="chart-toggle-btn" title="Maximize">⤢</button>}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", flex: isMaximized ? 1 : undefined, height: isMaximized ? "100%" : 220, minHeight: isMaximized ? 0 : undefined }}>
        <div style={{ width: "60%", height: "100%" }}>
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%" cy="50%"
              innerRadius="20%" outerRadius="100%"
              barSize={6}
              data={chartData}
            >
              <RadialBar
                minAngle={15}
                background={{ fill: "rgba(15,23,42,0.05)" }}
                clockWise
                dataKey="value"
                cornerRadius={3}
                onClick={(d) => onSelectItem && onSelectItem(d.name)}
                style={{ cursor: "pointer" }}
              />
              <Tooltip content={<NeonTooltip />} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
        <div className="custom-radial-legend" style={{ width: "40%", display: "flex", flexDirection: "column", gap: "6px", maxHeight: isMaximized ? "100%" : "190px", overflowY: "auto", paddingLeft: "10px", paddingRight: "4px" }}>
          {data.map((d, i) => {
            const isSelected = Array.isArray(selectedItem) ? selectedItem.includes(d.name.trim()) : (selectedItem && d.name.trim() === selectedItem.trim());
            const isDimmed = selectedItem && (Array.isArray(selectedItem) ? selectedItem.length > 0 && !isSelected : !isSelected);
            return (
              <div
                key={i}
                onClick={() => onSelectItem && onSelectItem(d.name)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: "pointer",
                  opacity: isDimmed ? 0.45 : 1,
                  transition: "all 0.2s",
                  border: isSelected ? `1px solid ${d.color}55` : "1px solid transparent",
                  background: isSelected ? `${d.color}15` : "transparent",
                  borderRadius: "4px",
                  padding: "2px 6px"
                }}
              >
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: d.color, flexShrink: 0 }} />
                <span style={{ fontSize: "10px", color: isSelected ? "#111827" : "#4b5563", fontWeight: isSelected ? 700 : 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {d.name.split(" ")[0]}
                </span>
                <span style={{ fontSize: "9px", fontFamily: "Orbitron", fontWeight: 700, color: d.color, marginLeft: "auto" }}>
                  {d.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Hierarchical Sunburst Donut for Course & Source ──────────────
function SunburstChart({ innerData, outerData, title, selectedSegment, onSelectSegment, selectedCourse, onSelectCourse, onMaximize, isMaximized }) {
  const [chartType, setChartType] = useState("sunburst");
  const activeInner = innerData.filter(d => d.value > 0);
  const activeOuter = outerData.filter(d => d.value > 0);

  return (
    <div className="chart-panel" style={{ height: isMaximized ? "100%" : undefined, display: isMaximized ? "flex" : undefined, flexDirection: isMaximized ? "column" : undefined }}>
      <div className="panel-header">
        <div className="panel-title">{title}</div>
        <div className="chart-toggle-group">
          {onMaximize && <button onClick={onMaximize} className="chart-toggle-btn" title="Maximize">⤢</button>}
          <button
            onClick={() => setChartType("sunburst")}
            className={`chart-toggle-btn ${chartType === "sunburst" ? "active" : ""}`}
          >
            Sunburst
          </button>
        </div>
      </div>
      <div className="sunburst-wrapper" style={{ display: "flex", gap: "12px", height: isMaximized ? "100%" : 220, flex: isMaximized ? 1 : undefined, minHeight: isMaximized ? 0 : undefined, alignItems: "center" }}>
        {/* Left Column: Sunburst Chart or Treemap */}
        <div style={{ width: "62%", height: "100%", position: "relative" }}>
          {chartType === "sunburst" && (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ left: 35, right: 0, top: 0, bottom: 0 }}>
                {/* Inner Segment Pie */}
                <Pie
                  data={activeInner}
                  dataKey="value"
                  cx="50%" cy="50%"
                  outerRadius={36}
                  paddingAngle={2}
                  onClick={(d) => onSelectSegment && onSelectSegment(d.name)}
                  style={{ cursor: "pointer" }}
                  labelLine={false}
                  label={({ cx, cy, midAngle, outerRadius, value, name, percent }) => {
                    const RADIAN = Math.PI / 180;
                    const radius = outerRadius * 0.55;
                    const x = cx + radius * Math.cos(-midAngle * RADIAN);
                    const y = cy + radius * Math.sin(-midAngle * RADIAN);
                    return (
                      <text
                        x={x}
                        y={y}
                        fill="#fff"
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={9}
                        fontWeight={700}
                      >
                        {name}
                        <tspan x={x} dy="10" fontSize={7} fontWeight={600} fill="rgba(255,255,255,0.85)">({value})</tspan>
                      </text>
                    );
                  }}
                >
                  {activeInner.map((d, i) => {
                    const isSelected = selectedSegment === d.name;
                    return (
                      <Cell
                        key={i}
                        fill={d.color}
                        fillOpacity={selectedSegment !== "ALL LEADS" && !isSelected ? 0.35 : 0.8}
                        stroke={isSelected ? "#fff" : "transparent"}
                        strokeWidth={2}
                        style={{
                          filter: isSelected ? `drop-shadow(0 0 8px ${d.color})` : "none"
                        }}
                      />
                    );
                  })}
                </Pie>

                {/* Outer Course Pie */}
                <Pie
                  data={activeOuter}
                  dataKey="value"
                  cx="50%" cy="50%"
                  innerRadius={42} outerRadius={62}
                  paddingAngle={1}
                  onClick={(d) => onSelectCourse && onSelectCourse(d.courseName)}
                  style={{ cursor: "pointer" }}
                  labelLine={{ stroke: '#94a3b8', strokeWidth: 1.2 }}
                  label={({ cx, cy, midAngle, outerRadius, value, name, percent, x, y }) => {
                    if (percent < 0.015) return null;
                    const srcName = name.split(" - ").slice(1).join(" - ");
                    const cleanCrsName = srcName
                      .replace("AI-Integrated Data Analytics\n(Power BI, Python, SQL, VBA)", "AI Data")
                      .replace("AI-Integrated Data Analytics", "AI Data")
                      .replace("AI Business Automation\n+ Digital Marketing", "AI Auto")
                      .replace("AI Business Automation", "AI Auto")
                      .replace("Full Stack Development", "Full Stack")
                      .replace("Power BI Mastery", "Power BI")
                      .replace("Python Programming", "Python")
                      .replace("Digital Marketing", "Dig. Mktg")
                      .replace("Machine Learning", "ML")
                      .replace("SQL & Database", "SQL")
                      .replace("Tally + GST", "Tally")
                      .replace("Not Interested", "Not Int");
                    return (
                      <text
                        x={x}
                        y={y}
                        fill="#1f2937"
                        fontSize={9}
                        fontWeight={700}
                        textAnchor={x > cx ? "start" : "end"}
                        dominantBaseline="central"
                      >
                        {cleanCrsName} ({value})
                      </text>
                    );
                  }}
                >
                  {activeOuter.map((d, i) => {
                    const isSelected = selectedCourse && d.courseName === selectedCourse;
                    const isDimmed = selectedCourse && !isSelected;
                    const isSegmentDimmed = selectedSegment !== "ALL LEADS" && d.segment !== selectedSegment;
                    return (
                      <Cell
                        key={i}
                        fill={d.color}
                        fillOpacity={(isDimmed || isSegmentDimmed) ? 0.25 : 0.85}
                        stroke={isSelected ? "#fff" : "transparent"}
                        strokeWidth={1.5}
                        style={{
                          filter: isSelected ? `drop-shadow(0 0 8px ${d.color})` : "none"
                        }}
                      />
                    );
                  })}
                </Pie>
                <Tooltip content={<NeonTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) }

          {chartType === "sunburst" && (
            <div style={{
              position: "absolute",
              top: "50%", left: "calc(50% + 17.5px)",
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
              textAlign: "center"
            }}>
              <div style={{ fontSize: "8px", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "1px" }}>
                {selectedSegment === "ALL LEADS" ? "ALL" : selectedSegment}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Breakdown details and list */}
        <div className="sunburst-details-col" style={{ width: "38%", height: "100%", overflowY: "auto", paddingRight: "4px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {activeInner.map((seg, idx) => {
              const segOuter = activeOuter.filter(o => o.segment === seg.name);
              const isSegSelected = selectedSegment === seg.name || selectedSegment === "ALL LEADS";
              return (
                <div key={idx} style={{ opacity: isSegSelected ? 1 : 0.35, transition: "opacity 0.2s" }}>
                  <div
                    onClick={() => onSelectSegment && onSelectSegment(seg.name)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontWeight: 700,
                      fontSize: "11px",
                      color: seg.color,
                      borderBottom: `1px solid ${seg.color}33`,
                      paddingBottom: "2px",
                      marginBottom: "4px",
                      cursor: "pointer"
                    }}
                  >
                    <span>{seg.name} Leads</span>
                    <span style={{ fontFamily: "Orbitron" }}>{seg.value}</span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                    {segOuter.map((c, cIdx) => {
                      const isCrsSelected = !selectedCourse || c.courseName === selectedCourse;
                      return (
                        <div
                          key={cIdx}
                          onClick={() => onSelectCourse && onSelectCourse(c.courseName)}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            fontSize: "9px",
                            color: isCrsSelected ? "#111827" : "#4b5563",
                            fontWeight: isCrsSelected ? 700 : 500,
                            cursor: "pointer",
                            padding: "1px 4px",
                            borderRadius: "3px",
                            background: selectedCourse === c.courseName ? `${c.color}15` : "transparent"
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "4px", overflow: "hidden" }}>
                            <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: c.color, flexShrink: 0 }} />
                            <span style={{ textOverflow: "ellipsis", whiteSpace: "nowrap", overflow: "hidden" }}>
                              {c.courseName}
                            </span>
                          </div>
                          <span style={{ fontFamily: "Orbitron", fontWeight: 700, color: isCrsSelected ? c.color : "#475569" }}>
                            {c.value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Funnel visual ─────────────────────────────────────────────────
function FunnelChart({ data, onMaximize, isMaximized }) {
  const [chartType, setChartType] = useState("funnel");
  const colors = ["#0369a1", "#1d4ed8", "#5b21b6", "#9d174d", "#9a3412", "#92400e"];
  return (
    <div className="chart-panel" style={{ height: isMaximized ? "100%" : undefined, display: isMaximized ? "flex" : undefined, flexDirection: isMaximized ? "column" : undefined }}>
      <div className="panel-header">
        <div className="panel-title">Conversion Funnel</div>
        <div className="chart-toggle-group">
          {onMaximize && <button onClick={onMaximize} className="chart-toggle-btn" title="Maximize">⤢</button>}
          <button
            onClick={() => setChartType("funnel")}
            className={`chart-toggle-btn ${chartType === "funnel" ? "active" : ""}`}
          >
            Funnel
          </button>
          <button
            onClick={() => setChartType("bar")}
            className={`chart-toggle-btn ${chartType === "bar" ? "active" : ""}`}
          >
            Bar
          </button>
        </div>
      </div>

      {chartType === "funnel" ? (
        <div className="funnel-wrap">
          {data.map((d, i) => {
            const w = 100 - i * 12;
            return (
              <div key={i} className="funnel-row" style={{ width: `${w}%` }}>
                <div
                  className="funnel-bar"
                  style={{
                    background: `linear-gradient(90deg, ${colors[i]}33, ${colors[i]}88)`,
                    borderLeft: `3px solid ${colors[i]}`,
                    boxShadow: `inset 0 0 20px ${colors[i]}22`
                  }}
                >
                  <span className="funnel-label" style={{ color: "#111827", fontWeight: 700 }}>{d.stage}</span>
                  <span className="funnel-val" style={{ color: "#111827", fontWeight: 800 }}>{d.value.toLocaleString()}</span>
                  <span className="funnel-pct" style={{ color: colors[i], fontWeight: 700 }}>{d.pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 5, right: 15, left: -15, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.07)" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="stage" type="category" axisLine={false} tickLine={false} tick={{ fill: "#1f2937", fontSize: 9, fontWeight: 700 }} width={75} />
              <Tooltip content={<NeonTooltip />} />
              <Bar dataKey="value" barSize={10} radius={[0, 4, 4, 0]}>
                {data.map((d, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

// ── Area + Bar trend ──────────────────────────────────────────────
function TrendChart({ data, onMaximize, isMaximized }) {
  const [chartType, setChartType] = useState("area");
  return (
    <div className="chart-panel" style={{ height: isMaximized ? "100%" : undefined, display: isMaximized ? "flex" : undefined, flexDirection: isMaximized ? "column" : undefined }}>
      <div className="panel-header">
        <div className="panel-title">Monthly Lead Trend</div>
        <div className="chart-toggle-group">
          {onMaximize && <button onClick={onMaximize} className="chart-toggle-btn" title="Maximize">⤢</button>}
          <button
            onClick={() => setChartType("area")}
            className={`chart-toggle-btn ${chartType === "area" ? "active" : ""}`}
          >
            Area
          </button>
          <button
            onClick={() => setChartType("bar")}
            className={`chart-toggle-btn ${chartType === "bar" ? "active" : ""}`}
          >
            Bar
          </button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={isMaximized ? "100%" : 200}>
        {chartType === "area" ? (
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gl" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0369a1" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#0369a1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9d174d" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#9d174d" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" />
            <XAxis dataKey="month" tick={{ fill: "#334155", fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#334155", fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8 }}
              labelStyle={{ color: "var(--cyan)" }}
              itemStyle={{ color: "var(--text)" }}
            />
            <Area type="monotone" dataKey="leads" stroke="#0369a1" strokeWidth={2.5} fill="url(#gl)" name="Total Leads" />
            <Area type="monotone" dataKey="converted" stroke="#9d174d" strokeWidth={2.5} fill="url(#gc)" name="Converted" />
          </AreaChart>
        ) : (
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" />
            <XAxis dataKey="month" tick={{ fill: "#1f2937", fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#1f2937", fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8 }}
              labelStyle={{ color: "var(--cyan)" }}
              itemStyle={{ color: "var(--text)" }}
            />
            <Bar dataKey="leads" fill="#0369a1" radius={[4, 4, 0, 0]} name="Total Leads" />
            <Bar dataKey="converted" fill="#9d174d" radius={[4, 4, 0, 0]} name="Converted" />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

// ── Radar chart for status ────────────────────────────────────────
function StatusRadar({ data, onMaximize, isMaximized }) {
  const [chartType, setChartType] = useState("radar");
  return (
    <div className="chart-panel" style={{ height: isMaximized ? "100%" : undefined, display: isMaximized ? "flex" : undefined, flexDirection: isMaximized ? "column" : undefined }}>
      <div className="panel-header">
        <div className="panel-title">Lead Status Overview</div>
        <div className="chart-toggle-group">
          {onMaximize && <button onClick={onMaximize} className="chart-toggle-btn" title="Maximize">⤢</button>}
          <button
            onClick={() => setChartType("radar")}
            className={`chart-toggle-btn ${chartType === "radar" ? "active" : ""}`}
          >
            Radar
          </button>
          <button
            onClick={() => setChartType("bar")}
            className={`chart-toggle-btn ${chartType === "bar" ? "active" : ""}`}
          >
            Bar
          </button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={isMaximized ? "100%" : 220}>
        {chartType === "radar" ? (
          <RadarChart data={data}>
            <PolarGrid stroke="rgba(15,23,42,0.1)" />
            <PolarAngleAxis dataKey="name" tick={{ fill: "#1e293b", fontSize: 10, fontWeight: 600 }} />
            <PolarRadiusAxis tick={false} axisLine={false} />
            <Radar dataKey="value" stroke="#0369a1" fill="#0369a1" fillOpacity={0.18} strokeWidth={2.5} />
            <Tooltip
              contentStyle={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8 }}
              labelStyle={{ color: "var(--cyan)" }}
              itemStyle={{ color: "var(--text)" }}
            />
          </RadarChart>
        ) : (
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.08)" />
            <XAxis dataKey="name" tick={{ fill: "#334155", fontSize: 9, fontWeight: 600 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#334155", fontSize: 9, fontWeight: 600 }} axisLine={false} tickLine={false} />
            <Tooltip content={<NeonTooltip />} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.color || "#00e5ff"} />
              ))}
            </Bar>
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

// ── Stacked bar (source top 5) ────────────────────────────────────
function FinancialOverview({ data, onMaximize, isMaximized }) {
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
          <YAxis tick={{ fill: "#1f2937", fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} tickFormatter={v => `${v/1000}k`} />
          <Tooltip
            contentStyle={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8 }}
            labelStyle={{ color: "var(--cyan)" }}
            itemStyle={{ color: "var(--text)" }}
            formatter={(value) => `${value.toLocaleString()}`}
          />
          <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Line type="monotone" dataKey="profit" name="Net Profit" stroke="#0ea5e9" strokeWidth={3} activeDot={{ r: 8 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Scrolling ticker ──────────────────────────────────────────────
function Ticker() {
  const items = [
    "🔵 Facebook/Meta: 2058 leads (65.7%)",
    "🟦 JustDial: 741 leads (23.6%)",
    "🔴 Instagram: 186 leads (5.9%)",
    "🟣 AI Data Analytics Course: 194 enrollments",
    "🟢 Data Analytics: 101 registrations",
    "🟡 Total B2C Leads: 3,134 | Period: Mar–Jun 2026",
    "🔵 Closed Deals: 324 (10.3% conversion)",
    "🟠 Walk-in Count: 530 prospects",
  ];
  return (
    <div className="ticker-wrap">
      <span className="ticker-label">LIVE</span>
      <div className="ticker-track">
        <div className="ticker-content">
          {[...items, ...items].map((t, i) => (
            <span key={i} className="ticker-item">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Counselor Colors ──────────────────────────────────────────────
const employeeColors = {
  "Neha Sharma":     "#92400e",
  "Vikram Malhotra": "#1d4ed8",
  "Priya Iyer":      "#9d174d",
  "Amit Sen":        "#065f46",
  "Ananya Roy":      "#5b21b6",
  "Rajesh Verma":    "#9a3412",
  "Siddharth Rao":   "#0369a1",
  "Divya Nair":      "#831843",
  "Sneha Reddy":     "#3f6212",
  "Aditya Mishra":   "#713f12",
  "Rohan Joshi":     "#155e75",
  "Kriti Jain":      "#7f1d1d"
};

// ── Main App ──────────────────────────────────────────────────────

const WrappedNeonDonut = withMaximize(NeonDonut);
const WrappedNeonHorizontalBar = withMaximize(NeonHorizontalBar);
const WrappedSunburstChart = withMaximize(SunburstChart);
const WrappedNeonRadialBar = withMaximize(NeonRadialBar);
const WrappedFunnelChart = withMaximize(FunnelChart);
const WrappedTrendChart = withMaximize(TrendChart);
const WrappedStatusRadar = withMaximize(StatusRadar);
const WrappedFinancialOverview = withMaximize(FinancialOverview);

export default function App() {
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSegment, setSelectedSegment] = useState("ALL LEADS");
  const [selectedDate, setSelectedDate] = useState("");


  const detailsRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (detailsRef.current && !detailsRef.current.contains(e.target)) {
        detailsRef.current.removeAttribute("open");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const dashboard = useMemo(() => {
    // Filter leads based on selectedSource AND selectedEmployees AND selectedSegment AND selectedCourse AND selectedDate
    const filtered = mockLeads.filter(l => {
      const matchesSource = !selectedSource || l.source.split("\n")[0].trim() === selectedSource;
      const matchesEmployee = selectedEmployees.length === 0 || selectedEmployees.includes(l.employee);
      const matchesSegment = selectedSegment === "ALL LEADS" || l.segment === selectedSegment;
      const matchesCourse = !selectedCourse || l.course.split("\n")[0].trim() === selectedCourse;
      const matchesDate = !selectedDate || l.date === selectedDate;
      return matchesSource && matchesEmployee && matchesSegment && matchesCourse && matchesDate;
    });

    const filteredTotal = filtered.length;

    // 1. Source Data
    const sourceCounts = {};
    filtered.forEach(l => {
      const key = l.source.split("\n")[0].trim();
      sourceCounts[key] = (sourceCounts[key] || 0) + 1;
    });
    const computedSourceData = sourceData.map(d => {
      const key = d.name.split("\n")[0].trim();
      return {
        ...d,
        value: sourceCounts[key] || 0
      };
    }).sort((a, b) => b.value - a.value);

    // 2. Course Data
    const courseCounts = {};
    filtered.forEach(l => {
      const key = l.course.split("\n")[0].trim();
      courseCounts[key] = (courseCounts[key] || 0) + 1;
    });
    const computedCourseData = courseData.map(d => {
      const key = d.name.split("\n")[0].trim();
      return {
        ...d,
        value: courseCounts[key] || 0
      };
    }).sort((a, b) => b.value - a.value);

    // 3. Status Data
    const statusCounts = {};
    filtered.forEach(l => {
      const key = l.status.split("\n")[0].trim();
      statusCounts[key] = (statusCounts[key] || 0) + 1;
    });
    const computedStatusData = statusData.map(d => {
      const key = d.name.split("\n")[0].trim();
      return {
        ...d,
        value: statusCounts[key] || 0
      };
    });

    // 4. Monthly Trend
    const monthlyCounts = {
      "Mar": { leads: 0, converted: 0 },
      "Apr": { leads: 0, converted: 0 },
      "May": { leads: 0, converted: 0 },
      "Jun": { leads: 0, converted: 0 }
    };
    filtered.forEach(l => {
      const monthMap = { "03": "Mar", "04": "Apr", "05": "May", "06": "Jun" };
      const monthKey = l.date.split("-")[1];
      const month = monthMap[monthKey];
      if (month) {
        monthlyCounts[month].leads += 1;
        if (l.status === "Closed" || l.status === "Registration") {
          monthlyCounts[month].converted += 1;
        }
      }
    });
    const computedMonthlyTrend = ["Mar", "Apr", "May", "Jun"].map(month => ({
      month,
      leads: monthlyCounts[month].leads,
      converted: monthlyCounts[month].converted
    }));

    // 5. Funnel Chart
    const computedFunnel = [
      { stage: "All Leads", value: filteredTotal, pct: 100 },
      { stage: "Consumed", value: statusCounts["Consumed"] || 0, pct: filteredTotal ? (((statusCounts["Consumed"] || 0) / filteredTotal) * 100).toFixed(1) : 0 },
      { stage: "Walkin", value: statusCounts["Walkin"] || 0, pct: filteredTotal ? (((statusCounts["Walkin"] || 0) / filteredTotal) * 100).toFixed(1) : 0 },
      { stage: "Prospect", value: statusCounts["Prospect"] || 0, pct: filteredTotal ? (((statusCounts["Prospect"] || 0) / filteredTotal) * 100).toFixed(1) : 0 },
      { stage: "Registration", value: statusCounts["Registration"] || 0, pct: filteredTotal ? (((statusCounts["Registration"] || 0) / filteredTotal) * 100).toFixed(1) : 0 },
      { stage: "Closed", value: statusCounts["Closed"] || 0, pct: filteredTotal ? (((statusCounts["Closed"] || 0) / filteredTotal) * 100).toFixed(1) : 0 },
    ];

    // 6. Employee Data
    const employeeCounts = {};
    filtered.forEach(l => {
      employeeCounts[l.employee] = (employeeCounts[l.employee] || 0) + 1;
    });
    const computedEmployeeData = Object.keys(employeeColors).map(name => ({
      name,
      value: employeeCounts[name] || 0,
      color: employeeColors[name]
    })).sort((a, b) => b.value - a.value);

    // 7. KPIs
    const topSrc = computedSourceData.length > 0 ? computedSourceData[0] : { name: "N/A", value: 0 };
    const validCourses = computedCourseData.filter(d => d.name !== "Other" && d.name !== "Not Interested");
    const topCrs = validCourses.length > 0 ? validCourses[0] : (computedCourseData[0] || { name: "N/A", value: 0 });

    const walkins = statusCounts["Walkin"] || 0;
    const registrations = statusCounts["Registration"] || 0;
    const closed = statusCounts["Closed"] || 0;
    const convRate = filteredTotal ? ((closed / filteredTotal) * 100).toFixed(1) : 0;

    // Sunburst data preparation
    const innerSegments = [
      { name: "B2B", value: 0, color: "#1d4ed8" },
      { name: "B2C", value: 0, color: "#9d174d" }
    ];
    const courseSegments = {};
    filtered.forEach(l => {
      const seg = l.segment;
      const crs = l.course.split("\n")[0].trim();
      if (seg === "B2B") innerSegments[0].value++;
      else innerSegments[1].value++;

      if (!courseSegments[seg]) courseSegments[seg] = {};
      courseSegments[seg][crs] = (courseSegments[seg][crs] || 0) + 1;
    });

    const outerCourses = [];
    const courseColorMap = {
      "Data Analytics":             "#92400e",
      "AI Business Automation":     "#9d174d",
      "Power BI Mastery":           "#1d4ed8",
      "Python Programming":         "#065f46",
      "Full Stack Development":     "#5b21b6",
      "Other":                      "#9a3412",
      "Not Interested":             "#334155",
      "AI-Integrated Data Analytics": "#0369a1"
    };

    if (courseSegments["B2B"]) {
      Object.keys(courseSegments["B2B"]).forEach(name => {
        outerCourses.push({
          name: `B2B - ${name}`,
          courseName: name,
          segment: "B2B",
          value: courseSegments["B2B"][name],
          color: courseColorMap[name] || "#e2e8f0"
        });
      });
    }
    if (courseSegments["B2C"]) {
      Object.keys(courseSegments["B2C"]).forEach(name => {
        outerCourses.push({
          name: `B2C - ${name}`,
          courseName: name,
          segment: "B2C",
          value: courseSegments["B2C"][name],
          color: courseColorMap[name] || "#e2e8f0"
        });
      });
    }

    return {
      total: filteredTotal,
      sourceData: computedSourceData,
      courseData: computedCourseData,
      statusData: computedStatusData,
      monthlyTrend: computedMonthlyTrend,
      conversionFunnel: computedFunnel,
      employeeData: computedEmployeeData,
      sunburstInner: innerSegments,
      sunburstOuter: outerCourses,
      topSource: topSrc,
      topCourse: topCrs,
      walkins,
      registrations,
      closed,
      convRate
    };
  }, [selectedSource, selectedEmployees, selectedSegment, selectedCourse, selectedDate]);

  const handleSelectSource = (sourceName) => {
    if (!sourceName) {
      setSelectedSource(null);
      return;
    }
    const normalized = sourceName.split("\n")[0].trim();
    setSelectedSource(selectedSource === normalized ? null : normalized);
  };

  const handleToggleEmployee = (employeeName) => {
    if (!employeeName) {
      setSelectedEmployees([]);
      return;
    }
    const normalized = employeeName.trim();
    setSelectedEmployees(prev =>
      prev.includes(normalized) ? prev.filter(e => e !== normalized) : [...prev, normalized]
    );
  };

  const handleSelectCourse = (courseName) => {
    if (!courseName) {
      setSelectedCourse(null);
      return;
    }
    const normalized = courseName.split("\n")[0].trim();
    setSelectedCourse(selectedCourse === normalized ? null : normalized);
  };

  const handleSelectSegment = (segmentName) => {
    if (!segmentName) {
      setSelectedSegment("ALL LEADS");
      return;
    }
    setSelectedSegment(selectedSegment === segmentName ? "ALL LEADS" : segmentName);
  };

  // Build filter visual badge description
  const activeFilterSub = useMemo(() => {
    const filters = [];
    if (selectedSegment !== "ALL LEADS") filters.push(`Segment: ${selectedSegment}`);
    if (selectedSource) filters.push(`Source: ${selectedSource}`);
    if (selectedEmployees.length > 0) filters.push(`Employees: ${selectedEmployees.length}`);
    if (selectedCourse) filters.push(`Course: ${selectedCourse}`);
    return filters.length > 0 ? `Filtered by ${filters.join(" + ")}` : "Mar – Jun 2026";
  }, [selectedSource, selectedEmployees, selectedSegment, selectedCourse]);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo-box">
            <span className="logo-text">MERIDA</span>
            <span className="logo-sub">TECH MINDS</span>
          </div>
          <div className="header-divider" />
          <div>
            <div className="header-title" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <input 
                type="date" 
                value={selectedDate} 
                onChange={e => setSelectedDate(e.target.value)}
                style={{
                  background: "var(--panel)", color: "var(--text)", border: "1px solid var(--border)", 
                  padding: "4px 10px", borderRadius: "6px", fontSize: "14px", fontWeight: "600", outline: "none", cursor: "pointer"
                }}
              />
              {selectedDate && (
                <button onClick={() => setSelectedDate("")} style={{ fontSize: "12px", background: "none", border: "none", color: "var(--cyan)", cursor: "pointer", padding: "0" }}>Clear</button>
              )}
            </div>
            
          </div>
        </div>
        <div className="header-right" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <div className="counselor-select-wrap">
            <details ref={detailsRef} className="multi-select-details" style={{ position: "relative" }}>
              <summary className="counselor-dropdown" style={{ listStyle: "none" }}>
                {selectedEmployees.length === 0 ? "All Employees" : `${selectedEmployees.length} Employee${selectedEmployees.length > 1 ? 's' : ''}`}
              </summary>
              <div style={{ position: "absolute", top: "100%", right: 0, marginTop: "8px", background: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "8px 12px", zIndex: 10, boxShadow: "0 4px 12px rgba(0,0,0,0.15)", minWidth: "180px", maxHeight: "250px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", cursor: "pointer", fontWeight: 700 }}>
                  <input type="checkbox" checked={selectedEmployees.length === 0} onChange={() => setSelectedEmployees([])} /> All Employees
                </label>
                <hr style={{ border: "none", borderTop: "1px solid #e2e8f0", margin: "2px 0" }} />
                {Object.keys(employeeColors).map(name => (
                  <label key={name} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", cursor: "pointer", color: employeeColors[name], fontWeight: 600 }}>
                    <input type="checkbox" checked={selectedEmployees.includes(name)} onChange={() => handleToggleEmployee(name)} /> {name}
                  </label>
                ))}
              </div>
            </details>
          </div>
          <div
            className={selectedSegment === "B2B" ? "badge" : "badge badge-outline"}
            onClick={() => setSelectedSegment("B2B")}
            style={{ cursor: "pointer", transition: "all 0.15s" }}
          >
            B2B
          </div>
          <div
            className={selectedSegment === "B2C" ? "badge" : "badge badge-outline"}
            onClick={() => setSelectedSegment("B2C")}
            style={{ cursor: "pointer", transition: "all 0.15s" }}
          >
            B2C
          </div>
          <div
            className={selectedSegment === "ALL LEADS" ? "badge" : "badge badge-outline"}
            onClick={() => setSelectedSegment("ALL LEADS")}
            style={{ cursor: "pointer", transition: "all 0.15s" }}
          >
            ALL LEADS
          </div>
        </div>
      </header>

      {/* KPI Row */}
      <div className="kpi-row">
        <KpiCard label="Total Leads"    value={dashboard.total}              sub={activeFilterSub}                              color="#0369a1" icon="◈" />
        <KpiCard label="Top Source"     value={dashboard.topSource.value}    sub={dashboard.topSource.name.split("\n")[0]}     color="#1d4ed8" icon="◉" />
        <KpiCard label="Walk-ins"       value={dashboard.walkins}            sub="Visited in-person"                             color="#065f46" icon="◎" />
        <KpiCard label="Registrations"  value={dashboard.registrations}      sub="Course enrolled"                               color="#5b21b6" icon="◆" />
        <KpiCard label="Closed Deals"   value={dashboard.closed}             sub={`${dashboard.convRate}% conv. rate`}          color="#9d174d" icon="★" />
        <KpiCard label="Top Course"     value={dashboard.topCourse.value}    sub={dashboard.topCourse.name.split("\n")[0]}     color="#92400e" icon="▲" />
      </div>

      {/* Row 1 */}
      <div className="grid-row grid-3">
        <WrappedNeonDonut
          data={dashboard.sourceData}
          title="Source Distribution"
          selectedItem={selectedSource}
          onSelectItem={handleSelectSource}
        />
        <WrappedNeonDonut
          data={dashboard.courseData}
          title="Course Distribution"
          selectedItem={selectedCourse}
          onSelectItem={handleSelectCourse}
        />
        <WrappedStatusRadar data={dashboard.statusData} />
      </div>

      {/* Row 2 */}
      <div className="grid-row grid-3">
        <WrappedNeonHorizontalBar
          data={dashboard.sourceData}
          title="Leads by Source"
          selectedItem={selectedSource}
          onSelectItem={handleSelectSource}
        />
        <WrappedSunburstChart
          innerData={dashboard.sunburstInner}
          outerData={dashboard.sunburstOuter}
          title="Leads by Segment & Course"
          selectedSegment={selectedSegment}
          onSelectSegment={handleSelectSegment}
          selectedCourse={selectedCourse}
          onSelectCourse={handleSelectCourse}
        />
        <WrappedNeonRadialBar
          data={dashboard.employeeData}
          title="Leads by Employee"
          selectedItem={selectedEmployees}
          onSelectItem={handleToggleEmployee}
        />
      </div>

      {/* Row 3 */}
      <div className="grid-row grid-3">
        <WrappedTrendChart data={dashboard.monthlyTrend} />
        <WrappedFinancialOverview data={dashboard.monthlyTrend} />
        <WrappedFunnelChart data={dashboard.conversionFunnel} />
      </div>


      {/* Footer */}
      <footer className="footer">
        <span>© 2026 Merida Tech Minds · CRM Dashboard</span>
        <span style={{ color: "var(--cyan)" }}>Data Period: {meta.period}</span>
        <span>Filtered Records: {dashboard.total.toLocaleString()}</span>
      </footer>
    </div>
  );
}

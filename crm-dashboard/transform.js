import fs from 'fs';
let content = fs.readFileSync('src/App.jsx', 'utf8');

// 1. Add HOC
const hoc = `
function withMaximize(WrappedComponent) {
  return function MaximizableChart(props) {
    const React = require('react');
    const { useState } = React;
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
`;

if (!content.includes('function withMaximize')) {
  content = content.replace('// ── Animated counter', hoc + '\n// ── Animated counter');
}

// 2. Inject maximize button
content = content.replace(/<div className="chart-toggle-group">/g, '<div className="chart-toggle-group">\n          {onMaximize && <button onClick={onMaximize} className="chart-toggle-btn" title="Maximize">⤢</button>}');

// 3. Inject props
content = content.replace(/function (NeonDonut|NeonHorizontalBar|SunburstChart|NeonRadialBar|FunnelChart|TrendChart|StatusRadar|SourceBar)\(\{\s*(.*?)\s*\}\) \{/g, 'function $1({ $2, onMaximize, isMaximized }) {');

// 4. Wrappers
const wrappers = `
const WrappedNeonDonut = withMaximize(NeonDonut);
const WrappedNeonHorizontalBar = withMaximize(NeonHorizontalBar);
const WrappedSunburstChart = withMaximize(SunburstChart);
const WrappedNeonRadialBar = withMaximize(NeonRadialBar);
const WrappedFunnelChart = withMaximize(FunnelChart);
const WrappedTrendChart = withMaximize(TrendChart);
const WrappedStatusRadar = withMaximize(StatusRadar);
const WrappedSourceBar = withMaximize(SourceBar);
`;
if (!content.includes('const WrappedNeonDonut')) {
  content = content.replace('export default function App() {', wrappers + '\nexport default function App() {');
}

// Replace chart tags in App return
content = content.replace(/<NeonDonut/g, '<WrappedNeonDonut');
content = content.replace(/<NeonHorizontalBar/g, '<WrappedNeonHorizontalBar');
content = content.replace(/<SunburstChart/g, '<WrappedSunburstChart');
content = content.replace(/<NeonRadialBar/g, '<WrappedNeonRadialBar');
content = content.replace(/<FunnelChart/g, '<WrappedFunnelChart');
content = content.replace(/<TrendChart/g, '<WrappedTrendChart');
content = content.replace(/<StatusRadar/g, '<WrappedStatusRadar');
content = content.replace(/<SourceBar/g, '<WrappedSourceBar');

// 5. Remove B2C Analytics header-sub
content = content.replace(/<div className="header-sub">B2C Analytics · \{meta\.period\}<\/div>/g, '');

// 6. Close Employee details dropdown on click outside
const refHook = `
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
`;
if (!content.includes('const detailsRef = useRef(null);')) {
  content = content.replace('  const dashboard = useMemo(() => {', refHook + '\n  const dashboard = useMemo(() => {');
  content = content.replace('<details className="multi-select-details" style={{ position: "relative" }}>', '<details ref={detailsRef} className="multi-select-details" style={{ position: "relative" }}>');
}

// 7. Remove Treemap from Sunburst
content = content.replace(/<button\s*onClick=\{.*?\s*className=\{.*treemap.*?\}.*?>\s*Treemap\s*<\/button>/s, '');
// Remove treemap fallback inside Sunburst
content = content.replace(/: \(\s*<ResponsiveContainer width="100%" height="100%">\s*<Treemap.*?<\/ResponsiveContainer>\s*\)/s, '');
// Change ternary for chartType === 'sunburst' to just render the pie
content = content.replace(/\{chartType === "sunburst" \? \(/, '{chartType === "sunburst" && (');

// 8. Make sure that isMaximized changes chart height
content = content.replace(/<div style=\{\{ height: 220 \}\}>/g, '<div style={{ height: isMaximized ? "100%" : 220 }}>');
// Replace other hardcoded heights if needed
content = content.replace(/<div style=\{\{ display: "flex", gap: "12px", height: 220, alignItems: "center" \}\}>/g, '<div style={{ display: "flex", gap: "12px", height: isMaximized ? "100%" : 220, alignItems: "center" }}>');
content = content.replace(/<ResponsiveContainer width="100%" height=\{200\}>/g, '<ResponsiveContainer width="100%" height={isMaximized ? "100%" : 200}>');
content = content.replace(/<ResponsiveContainer width="100%" height=\{220\}>/g, '<ResponsiveContainer width="100%" height={isMaximized ? "100%" : 220}>');

// Remove slice from Sunburst Course List
content = content.replace(/\{segOuter\.slice\(0, 4\)\.map/g, '{segOuter.map');
content = content.replace(/\{segOuter\.length > 4.*?<\/div>/s, ''); // remove the '+ X more courses' fallback

// Remove slice from NeonRadialBar Legend
content = content.replace(/data\.slice\(0, 6\)\.map/g, 'data.map');

fs.writeFileSync('src/App.jsx', content);
console.log('Done.');

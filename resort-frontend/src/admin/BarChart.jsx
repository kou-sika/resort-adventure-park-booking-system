import { rupees } from "../utils/format";

// A plain bar chart made of divs. data = [{ label, value }]
export default function BarChart({ data, money = true, labelEvery = 1 }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="chart" role="img" aria-label="Bar chart">
      {data.map((d, i) => (
        <div key={d.label + i} className="chart-col" title={`${d.label}: ${money ? rupees(d.value) : d.value}`}>
          <div className="chart-bar-wrap">
            <div className="chart-bar" style={{ height: `${(d.value / max) * 100}%` }} />
          </div>
          <span className="chart-label">{i % labelEvery === 0 ? d.label : ""}</span>
        </div>
      ))}
    </div>
  );
}

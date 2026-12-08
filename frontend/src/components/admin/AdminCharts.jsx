import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const colors = ["#c5a46d", "#5c796e", "#a65c52"];

export default function AdminCharts({ chart }) {
  return <div className="charts">
    <div className="donut-wrap"><ResponsiveContainer width="100%" height={210}><PieChart><Pie data={chart} dataKey="value" innerRadius={55} outerRadius={78} paddingAngle={3}>{chart.map((entry, i) => <Cell key={entry.name} fill={colors[i]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div>
    <div className="chart-legend">{chart.map((value, i) => <div key={value.name}><i style={{ background: colors[i] }}/><span>{value.name}</span><b>{value.value}</b></div>)}</div>
    <div className="bar-chart"><ResponsiveContainer width="100%" height={210}><BarChart data={chart} margin={{ top: 15, right: 0, left: -25, bottom: 0 }}><CartesianGrid vertical={false} stroke="#ece9e2"/><XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#777" }}/><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#777" }}/><Tooltip cursor={{ fill: "#f7f5ef" }}/><Bar dataKey="value" fill="#c5a46d" radius={[3, 3, 0, 0]} barSize={28}/></BarChart></ResponsiveContainer></div>
  </div>;
}

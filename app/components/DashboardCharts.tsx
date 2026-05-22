// "use client";
// import React, { useEffect, useState } from "react";
// import {
//   ResponsiveContainer,
//   AreaChart,
//   Area,
//   XAxis,
//   YAxis,
//   Tooltip,
//   CartesianGrid,
//   LineChart,
//   Line,
//   Legend,
// } from "recharts";

// export type DataPoint = {
//   date: string;
//   completion: number; // 0-1
//   productivity: number; // 0-100
// };

// export function generateMockData(days: number = 14): DataPoint[] {
//   const out: DataPoint[] = [];
//   const now = new Date();
//   for (let i = days - 1; i >= 0; i--) {
//     const d = new Date(now);
//     d.setDate(now.getDate() - i);
//     const date = d.toISOString().slice(0, 10);
//     // create some sinusoidal/random variation
//     const base = 0.5 + Math.sin((i / days) * Math.PI * 2) * 0.25;
//     const noise = (Math.random() - 0.5) * 0.15;
//     const completion = Math.max(0, Math.min(1, base + noise));
//     const productivity = Math.round(50 + completion * 50 + (Math.random() - 0.5) * 10);
//     out.push({ date, completion: Number(completion.toFixed(2)), productivity });
//   }
//   return out;
// }

// export function computeMetrics(data: DataPoint[]) {
//   if (!data || data.length === 0) return { completionRate: 0, productivityScore: 0 };
//   const completionRate = Math.round((data.reduce((s, d) => s + d.completion, 0) / data.length) * 100);
//   const productivityScore = Math.round(data.reduce((s, d) => s + d.productivity, 0) / data.length);
//   return { completionRate, productivityScore };
// }

// export default function DashboardCharts({
//   days = 30,
//   data,
// }: {
//   days?: number;
//   data?: DataPoint[];
// }){
//   const [width, setWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 1024);
//   useEffect(() => {
//     const onResize = () => setWidth(window.innerWidth);
//     window.addEventListener("resize", onResize);
//     return () => window.removeEventListener("resize", onResize);
//   }, []);

//   const isMobile = width < 640;

//   const data30 = data || generateMockData(days);
//   const data7 = (data30 && data30.slice(-7)) || generateMockData(7);

//   function CustomTooltip({ active, payload, label }: any) {
//     if (!active || !payload || payload.length === 0) return null;
//     return (
//       <div className="p-2 bg-white dark:bg-black rounded-md border shadow-sm text-sm">
//         <div className="font-medium">{label}</div>
//         {payload.map((p: any, i: number) => (
//           <div key={i} className="flex items-center gap-2 mt-1">
//             <div style={{ width: 10, height: 10, background: p.stroke }} className="rounded-sm" />
//             <div>{p.name}: {p.dataKey === 'completion' ? `${Math.round(p.value * 100)}%` : p.value}</div>
//           </div>
//         ))}
//       </div>
//     );
//   }

//   function CustomLegend(props: any) {
//     const { payload } = props;
//     if (!payload) return null;
//     return (
//       <div className="flex items-center gap-3 flex-wrap mt-3">
//         {payload.map((entry: any, idx: number) => (
//           <div key={`legend-${idx}`} className="flex items-center gap-2 text-sm">
//             <span style={{ width: 10, height: 10, background: entry.color }} className="rounded-sm inline-block" />
//             <span className="text-zinc-600 dark:text-zinc-300">{entry.value}</span>
//           </div>
//         ))}
//       </div>
//     );
//   }
// const [mounted, setMounted] = useState(false);

// useEffect(() => {
//   setMounted(true);
// }, []);

// if (!mounted) return null;
//   return (
//     <div className="space-y-6">
//       <div className="card">
//         <h3 className="text-lg font-semibold mb-3">Last 7 Days</h3>
//         <div style={{ width: "100%", height: isMobile ? 180 : 220 }}>
//           <ResponsiveContainer>
//             <AreaChart data={data7} margin={{ top: 6, right: 12, left: 0, bottom: 0 }}>
//               <defs>
//                 <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
//                   <stop offset="5%" stopColor="#34d399" stopOpacity={0.8} />
//                   <stop offset="95%" stopColor="#34d399" stopOpacity={0.1} />
//                 </linearGradient>
//               </defs>
//               <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.06} />
//               <XAxis dataKey="date" tick={{ fontSize: 12 }} interval={isMobile ? Math.max(0, Math.floor(data7.length / 3)) : 0} />
//               <YAxis tick={{ fontSize: 12 }} domain={[0, 1]} tickFormatter={(v) => `${Math.round(Number(v) * 100)}%`} />
//               <Tooltip content={<CustomTooltip />} />
//               <Area type="monotone" dataKey="completion" name="completion" stroke="#10b981" fillOpacity={1} fill="url(#colorComp)" />
//             </AreaChart>
//           </ResponsiveContainer>
//         </div>
//       </div>

//       <div className="card">
//         <h3 className="text-lg font-semibold mb-3">Last {days} Days Productivity</h3>
//         <div style={{ width: "100%", height: isMobile ? 200 : 260 }}>
//           <ResponsiveContainer>
//             <LineChart data={data30} margin={{ top: 6, right: 12, left: 0, bottom: 0 }}>
//               <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.06} />
//               <XAxis dataKey="date" tick={{ fontSize: 12 }} interval={isMobile ? Math.max(0, Math.floor(data30.length / 4)) : 0} />
//               <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
//               <Tooltip content={<CustomTooltip />} />
//               <Legend content={CustomLegend} />
//               <Line type="monotone" dataKey="productivity" name="productivity" stroke="#6366f1" strokeWidth={2} dot={!isMobile} />
//             </LineChart>
//           </ResponsiveContainer>
//         </div>
//       </div>
//     </div>
//   );
// }



"use client";
import React, { useEffect, useState } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

export type DataPoint = {
  date: string;
  completion: number;
  productivity: number;
};

export function generateMockData(days: number = 14): DataPoint[] {
  const out: DataPoint[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const date = d.toISOString().slice(0, 10);
    const base = 0.5 + Math.sin((i / days) * Math.PI * 2) * 0.25;
    const noise = (Math.random() - 0.5) * 0.15;
    const completion = Math.max(0, Math.min(1, base + noise));
    const productivity = Math.round(50 + completion * 50 + (Math.random() - 0.5) * 10);
    out.push({ date, completion: Number(completion.toFixed(2)), productivity });
  }
  return out;
}

export function computeMetrics(data: DataPoint[]) {
  if (!data || data.length === 0) return { completionRate: 0, productivityScore: 0 };
  const completionRate = Math.round((data.reduce((s, d) => s + d.completion, 0) / data.length) * 100);
  const productivityScore = Math.round(data.reduce((s, d) => s + d.productivity, 0) / data.length);
  return { completionRate, productivityScore };
}

export default function DashboardCharts({
  days = 30,
  data,
}: {
  days?: number;
  data?: DataPoint[];
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const currentData = data || generateMockData(days);
  const { completionRate, productivityScore } = computeMetrics(currentData);

  const completionPieData = [
    { name: "Completed", value: completionRate },
    { name: "Remaining", value: 100 - completionRate },
  ];

  const productivityPieData = [
    { name: "Productive Score", value: productivityScore },
    { name: "Gap to Perfect", value: 100 - productivityScore },
  ];

  const COLORS = ["#10b981", "#e4e4e7"]; 
  const PROD_COLORS = ["#6366f1", "#e4e4e7"];

  function CustomTooltip({ active, payload }: any) {
    if (!active || !payload || payload.length === 0) return null;
    return (
      <div className="p-2 bg-white dark:bg-zinc-900 rounded-md border shadow-sm text-xs font-semibold">
        {payload[0].name}: {payload[0].value}%
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
      
      {/* প্রথম পাই চার্ট: রুটিন সাকসেস রেট */}
      <div className="card p-4 flex flex-col items-center justify-center bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">Routines Done</h4>
        <div className="w-full h-[180px] flex items-center justify-center relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={completionPieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                <Cell fill={COLORS[0]} />
                <Cell fill={COLORS[1]} />
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute text-center">
            <span className="text-2xl font-black text-zinc-800 dark:text-zinc-100">{completionRate}%</span>
            <p className="text-[10px] uppercase font-bold tracking-tight text-zinc-400">Success</p>
          </div>
        </div>
      </div>

      {/* দ্বিতীয় পাই চার্ট: প্রোডাক্টিভিটি স্কোর */}
      <div className="card p-4 flex flex-col items-center justify-center bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">Productivity Balance</h4>
        <div className="w-full h-[180px] flex items-center justify-center relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={productivityPieData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >
                <Cell fill={PROD_COLORS[0]} />
                <Cell fill={PROD_COLORS[1]} />
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute text-center">
            <span className="text-2xl font-black text-zinc-800 dark:text-zinc-100">{productivityScore}</span>
            <p className="text-[10px] uppercase font-bold tracking-tight text-zinc-400">Score</p>
          </div>
        </div>
      </div>

    </div>
  );
}
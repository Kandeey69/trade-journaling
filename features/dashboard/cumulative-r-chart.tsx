"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function CumulativeRChart({ data }: { data: Array<{ date: string; r: number }> }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="cumulativeR" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#42d4ff" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#42d4ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
          <Tooltip
            cursor={{ stroke: "rgba(66,212,255,0.35)" }}
            contentStyle={{
              background: "#0d1117",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 8,
              color: "#e5edf6"
            }}
          />
          <Area type="monotone" dataKey="r" stroke="#42d4ff" strokeWidth={2} fill="url(#cumulativeR)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

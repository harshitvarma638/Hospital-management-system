"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const data = [
  { week: "W1", Scheduled: 24, Completed: 18, Cancelled: 3 },
  { week: "W2", Scheduled: 30, Completed: 25, Cancelled: 2 },
  { week: "W3", Scheduled: 28, Completed: 22, Cancelled: 4 },
  { week: "W4", Scheduled: 35, Completed: 30, Cancelled: 1 },
];

export function AppointmentsChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barSize={10}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="week" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Scheduled" fill="#06b6d4" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Cancelled" fill="#f87171" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

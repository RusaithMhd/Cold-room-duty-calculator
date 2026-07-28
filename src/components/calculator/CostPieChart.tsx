'use client';

import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip
} from 'recharts';

interface ChartItem {
  name: string;
  value: number;
  color: string;
}

interface CostPieChartProps {
  data: ChartItem[];
}

export default function CostPieChart({ data }: CostPieChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={70}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value: any) => value !== undefined ? `£${Number(value).toLocaleString()}` : ''} />
      </PieChart>
    </ResponsiveContainer>
  );
}

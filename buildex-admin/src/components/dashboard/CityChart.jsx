import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '../ui/Card';

export const CityChart = ({ data = [] }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>🗺️ تحليل المدن (أعلى 10)</CardTitle>
      </CardHeader>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="city" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Legend />
          <Bar dataKey="interested" name="مهتم" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="followUp" name="متابعة" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="notInterested" name="غير مهتم" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};
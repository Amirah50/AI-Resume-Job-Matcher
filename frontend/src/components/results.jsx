import { PieChart, Pie, Cell, Tooltip } from 'recharts';

export default function Results({ data }) {
  const chartData = [
    { name: 'Matched', value: data.match_score },
    { name: 'Missing', value: 100 - data.match_score }
  ];
  const COLORS = ['#10B981', '#EF4444'];

  return (
    <div className="p-6 bg-white rounded-xl shadow">
      <h2 className="text-2xl font-bold">Match Score: {data.match_score}%</h2>
      <PieChart width={300} height={200}>
        <Pie data={chartData} cx={150} cy={100} outerRadius={80} fill="#8884d8" dataKey="value">
          {chartData.map((_, i) => <Cell key={`cell-${i}`} fill={COLORS[i % 2]} />)}
        </Pie>
        <Tooltip />
      </PieChart>
      <div className="mt-4">
        <p className="font-semibold text-green-600">✅ Matched: {data.matched_skills.join(', ')}</p>
        <p className="font-semibold text-red-500 mt-2">🔺 Missing: {data.missing_skills.join(', ')}</p>
        <p className="mt-4 text-gray-700">{data.explanation}</p>
      </div>
    </div>
  );
}
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export default function Results({ data, onReset }) {
  const chartData = [
    { name: 'Matched', value: data.match_score, color: '#10B981' },
    { name: 'Missing', value: Math.max(0, 100 - data.match_score), color: '#EF4444' }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Analysis Results</h2>
        <p className="text-gray-600">Here's how your resume matches the job</p>
      </div>

      {/* Match Score */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Overall Match Score</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center mt-4">
            <span className={`text-5xl font-bold ${
              data.match_score >= 70 ? 'text-green-500' : 
              data.match_score >= 40 ? 'text-yellow-500' : 'text-red-500'
            }`}>
              {data.match_score}%
            </span>
          </div>
        </div>

        {/* Skills Breakdown */}
        <div className="space-y-6">
          {/* Matched Skills */}
          <div className="bg-green-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center">
              <span className="mr-2">✅</span> Matched Skills ({data.matched_skills?.length || 0})
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.matched_skills && data.matched_skills.length > 0 ? (
                data.matched_skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No matched skills found</p>
              )}
            </div>
          </div>

          {/* Missing Skills */}
          <div className="bg-red-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-red-800 mb-3 flex items-center">
              <span className="mr-2">⚠️</span> Missing Skills ({data.missing_skills?.length || 0})
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.missing_skills && data.missing_skills.length > 0 ? (
                data.missing_skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-red-200 text-red-800 rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-gray-500 text-sm">Great! No missing skills!</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Explanation */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
          <span className="mr-2">🤖</span> AI Explanation
        </h3>
        <p className="text-gray-700 leading-relaxed">
          {data.explanation || "No explanation available"}
        </p>
      </div>

      {/* Recommendations */}
      {data.missing_skills && data.missing_skills.length > 0 && (
        <div className="bg-yellow-50 rounded-xl p-6 mb-6">
          <h3 className="text-lg font-semibold text-yellow-800 mb-3 flex items-center">
            <span className="mr-2">💡</span> Recommended Learning Path
          </h3>
          <ul className="space-y-2">
            {data.missing_skills.slice(0, 3).map((skill, index) => (
              <li key={index} className="text-gray-700 flex items-start">
                <span className="text-yellow-600 mr-2">→</span>
                Learn <strong>{skill}</strong> - Consider online courses or tutorials
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Reset Button */}
      <div className="text-center">
        <button
          onClick={onReset}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg"
        >
          🔄 Analyze Another Resume
        </button>
      </div>
    </div>
  );
}
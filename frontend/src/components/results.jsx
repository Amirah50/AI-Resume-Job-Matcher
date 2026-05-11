import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function Results({ data, onReset }) {
  const chartData = [
    { name: 'Matched', value: data.match_score, color: '#10B981' },
    { name: 'Missing', value: Math.max(0, 100 - data.match_score), color: '#EF4444' }
  ];

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-500';
    if (score >= 40) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreGradient = (score) => {
    if (score >= 70) return 'from-green-400 to-green-600';
    if (score >= 40) return 'from-yellow-400 to-yellow-600';
    return 'from-red-400 to-red-600';
  };

  return (
    <div className="glass rounded-3xl shadow-2xl p-8 md:p-12 max-w-7xl mx-auto animate-slide-up">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl mb-4 shadow-lg">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h2 className="text-4xl font-bold text-gray-800 mb-2">Analysis Results</h2>
        <p className="text-gray-600 text-lg">Here's how your resume matches the job</p>
      </div>

      {/* Match Score Card */}
      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-3xl p-8 mb-8 card-hover border border-purple-100">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Overall Match Score</h3>
            <p className="text-gray-600 mb-6">Based on skill alignment analysis</p>
            <div className={`text-7xl font-extrabold bg-gradient-to-r ${getScoreGradient(data.match_score)} bg-clip-text text-transparent`}>
              {data.match_score}%
            </div>
            <p className={`text-lg font-semibold mt-2 ${getScoreColor(data.match_score)}`}>
              {data.match_score >= 70 ? 'Excellent Match! 🎉' : 
               data.match_score >= 40 ? 'Good Match! 👍' : 'Needs Improvement 📚'}
            </p>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <defs>
                  <linearGradient id="colorMatched" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.9}/>
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.9}/>
                  </linearGradient>
                  <linearGradient id="colorMissing" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity={0.9}/>
                    <stop offset="100%" stopColor="#DC2626" stopOpacity={0.9}/>
                  </linearGradient>
                </defs>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  strokeWidth={0}
                >
                  <Cell fill="url(#colorMatched)" />
                  <Cell fill="url(#colorMissing)" />
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255,255,255,0.95)', 
                    borderRadius: '12px', 
                    border: 'none',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Matched Skills */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 card-hover border border-green-200">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center mr-3 shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800">
              Matched Skills ({data.matched_skills?.length || 0})
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.matched_skills && data.matched_skills.length > 0 ? (
              data.matched_skills.map((skill, index) => (
                <span
                  key={index}
                  className="skill-badge px-4 py-2 bg-white text-green-700 rounded-xl text-sm font-semibold shadow-md border border-green-200"
                >
                  ✓ {skill}
                </span>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No matched skills found</p>
            )}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl p-6 card-hover border border-red-200">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center justify-center mr-3 shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800">
              Missing Skills ({data.missing_skills?.length || 0})
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.missing_skills && data.missing_skills.length > 0 ? (
              data.missing_skills.map((skill, index) => (
                <span
                  key={index}
                  className="skill-badge px-4 py-2 bg-white text-red-700 rounded-xl text-sm font-semibold shadow-md border border-red-200"
                >
                  ✗ {skill}
                </span>
              ))
            ) : (
              <p className="text-gray-500 text-sm">Great! No missing skills!</p>
            )}
          </div>
        </div>
      </div>

      {/* AI Explanation */}
      <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl p-6 mb-6 text-white shadow-xl card-hover">
        <div className="flex items-start">
          <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center mr-4 flex-shrink-0">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-2">AI Analysis</h3>
            <p className="text-white/95 leading-relaxed text-lg">
              {data.explanation || "No explanation available"}
            </p>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {data.missing_skills && data.missing_skills.length > 0 && (
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 mb-8 border border-yellow-200 card-hover">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center mr-3 shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800">Recommended Learning Path</h3>
          </div>
          <ul className="space-y-3">
            {data.missing_skills.slice(0, 4).map((skill, index) => (
              <li key={index} className="flex items-start bg-white/60 rounded-xl p-3">
                <span className="flex-shrink-0 w-8 h-8 bg-yellow-500 text-white rounded-lg flex items-center justify-center font-bold mr-3">
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold text-gray-800">Learn <span className="text-yellow-700">{skill}</span></p>
                  <p className="text-sm text-gray-600">Consider online courses, tutorials, or hands-on projects</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Reset Button */}
      <div className="text-center">
        <button
          onClick={onReset}
          className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 text-white rounded-2xl font-bold text-lg hover:from-purple-700 hover:via-indigo-700 hover:to-pink-700 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 btn-shine"
        >
          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Analyze Another Resume
        </button>
      </div>
    </div>
  );
}
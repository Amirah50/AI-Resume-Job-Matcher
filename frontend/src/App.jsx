import { useState } from 'react';
import UploadForm from './components/UploadForm';
import Results from './components/Results';
import { matchResume } from './services/api';

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = async (resumeFile, jobDescription) => {
    setLoading(true);
    setError(null);

    try {
      const data = await matchResume(resumeFile, jobDescription);
      setResult(data);
    } catch (err) {
      setError(
        err.message ||
          'Failed to analyze resume. Please make sure the backend is running.'
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-white mb-4">
            AI Resume Analyzer
          </h1>

          <p className="text-white text-xl opacity-90">
            Upload your resume and paste a job description
            to get AI-powered insights
          </p>
        </div>

        {error && (
          <div className="bg-red-500 text-white p-4 rounded-xl mb-6 shadow-lg">
            <strong>Error:</strong> {error}
          </div>
        )}

        {!result ? (
          <UploadForm
            onAnalyze={handleAnalyze}
            loading={loading}
          />
        ) : (
          <Results
            data={result}
            onReset={handleReset}
          />
        )}
      </div>
    </div>
  );
}

export default App;
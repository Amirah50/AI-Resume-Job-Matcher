import { useState } from 'react';
import UploadForm from './components/UploadForm';
import Results from './components/results';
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
      setError('Failed to analyze resume. Please make sure the backend is running on http://localhost:5000');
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
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto">
        {error && (
          <div className="max-w-4xl mx-auto mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-xl">
            <strong>Error:</strong> {error}
          </div>
        )}

        {!result ? (
          <UploadForm onAnalyze={handleAnalyze} loading={loading} />
        ) : (
          <Results data={result} onReset={handleReset} />
        )}
      </div>
    </div>
  );
}

export default App;
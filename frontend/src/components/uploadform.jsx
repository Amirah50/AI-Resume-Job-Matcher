import { useState } from 'react';

function UploadForm({ onAnalyze, loading }) {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!resumeFile || !jobDescription) {
      alert('Please upload a resume and enter a job description.');
      return;
    }

    onAnalyze(resumeFile, jobDescription);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl p-10">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-gray-800 mb-3">
          Upload & Analyze
        </h2>

        <p className="text-gray-500">
          Get instant AI-powered feedback on your resume
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Resume Upload */}
        <div>
          <label className="block text-lg font-semibold text-gray-700 mb-3">
            📄 Your Resume
          </label>

          <div className="border-2 border-dashed border-pink-300 rounded-2xl p-10 text-center hover:border-pink-500 transition">
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setResumeFile(e.target.files[0])}
              className="mb-4"
            />

            <p className="text-gray-600">
              Drop your PDF here, or click to browse
            </p>

            <p className="text-sm text-gray-400 mt-2">
              PDF format only (max 10MB)
            </p>

            {resumeFile && (
              <div className="mt-4 text-pink-600 font-medium">
                Selected: {resumeFile.name}
              </div>
            )}
          </div>
        </div>

        {/* Job Description */}
        <div>
          <label className="block text-lg font-semibold text-gray-700 mb-3">
            💼 Job Description
          </label>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description here..."
            rows="8"
            className="w-full border border-gray-300 rounded-2xl p-4 focus:outline-none focus:ring-4 focus:ring-pink-300"
          />

          <p className="text-sm text-gray-400 mt-2">
            {jobDescription.length} characters
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 rounded-2xl transition shadow-lg disabled:opacity-50"
        >
          {loading ? 'Analyzing Resume...' : '🎯 Analyze My Resume'}
        </button>
      </form>
    </div>
  );
}

export default UploadForm;
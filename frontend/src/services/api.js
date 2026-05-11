import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const matchResume = async (resumeFile, jobDescription) => {
  try {
    console.log('📤 Sending request to backend...');
    console.log('File:', resumeFile.name);
    console.log('Job description length:', jobDescription.length);

    const formData = new FormData();
    formData.append('resume', resumeFile);
    formData.append('job_description', jobDescription);

    const response = await axios.post(`${API_BASE_URL}/match`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    console.log('✅ Response received:', response.data);
    return response.data;
    
  } catch (error) {
    console.error('❌ API Error:', error);
    
    if (error.response) {
      // Server responded with error
      console.error('Response data:', error.response.data);
      throw new Error(error.response.data.error || 'Backend error');
    } else if (error.request) {
      // Request made but no response
      console.error('No response received. Request:', error.request);
      throw new Error('Cannot connect to backend. Is it running on http://localhost:5000?');
    } else {
      // Other error
      throw new Error('Failed to analyze resume. Please try again.');
    }
  }
};
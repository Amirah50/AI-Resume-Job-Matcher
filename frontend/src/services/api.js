import axios from 'axios';
const API = axios.create({ baseURL: 'http://localhost:5000/api' });

export const matchResume = (resumeFile, jobDesc) => {
  const formData = new FormData();
  formData.append('resume', resumeFile);
  formData.append('job_description', jobDesc);
  return API.post('/match', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

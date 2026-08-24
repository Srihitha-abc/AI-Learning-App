const API_BASE = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
};

const api = {
  // Auth
  register: (data) => fetch(`${API_BASE}/auth/register`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  login: (data) => fetch(`${API_BASE}/auth/login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  getMe: () => fetch(`${API_BASE}/auth/me`, { headers: getHeaders() }).then(handleResponse),
  updateProfile: (data) => fetch(`${API_BASE}/auth/profile`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),

  // AI Tutor
  tutorChat: (data) => fetch(`${API_BASE}/ai/tutor`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  getChatHistory: () => fetch(`${API_BASE}/ai/chats`, { headers: getHeaders() }).then(handleResponse),
  getChatById: (id) => fetch(`${API_BASE}/ai/chats/${id}`, { headers: getHeaders() }).then(handleResponse),
  deleteChat: (id) => fetch(`${API_BASE}/ai/chats/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // AI Generation
  generateQuiz: (data) => fetch(`${API_BASE}/ai/generate-quiz`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  codingHelp: (data) => fetch(`${API_BASE}/ai/coding-help`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  generateFlashcards: (data) => fetch(`${API_BASE}/ai/generate-flashcards`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  summarizeDocument: (data) => fetch(`${API_BASE}/ai/summarize-document`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),

  // Quizzes
  getQuizzes: (params) => fetch(`${API_BASE}/quizzes?${new URLSearchParams(params)}`, { headers: getHeaders() }).then(handleResponse),
  getQuizById: (id) => fetch(`${API_BASE}/quizzes/${id}`, { headers: getHeaders() }).then(handleResponse),
  createQuiz: (data) => fetch(`${API_BASE}/quizzes`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  submitQuiz: (id, data) => fetch(`${API_BASE}/quizzes/${id}/submit`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),

  // Practice
  startPractice: (data) => fetch(`${API_BASE}/practice/start`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  submitPractice: (id, data) => fetch(`${API_BASE}/practice/${id}/submit`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  getPracticeHistory: () => fetch(`${API_BASE}/practice/history`, { headers: getHeaders() }).then(handleResponse),

  // Documents
  uploadDocument: (formData) => {
    const token = localStorage.getItem('token');
    return fetch(`${API_BASE}/documents/upload`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData }).then(handleResponse);
  },
  getDocuments: () => fetch(`${API_BASE}/documents`, { headers: getHeaders() }).then(handleResponse),
  getDocumentById: (id) => fetch(`${API_BASE}/documents/${id}`, { headers: getHeaders() }).then(handleResponse),
  summarizeDoc: (id) => fetch(`${API_BASE}/documents/${id}/summarize`, { method: 'POST', headers: getHeaders() }).then(handleResponse),
  askDocumentQuestion: (id, data) => fetch(`${API_BASE}/documents/${id}/ask`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  deleteDocument: (id) => fetch(`${API_BASE}/documents/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Flashcards
  getFlashcardDecks: () => fetch(`${API_BASE}/flashcards`, { headers: getHeaders() }).then(handleResponse),
  getFlashcardDeck: (id) => fetch(`${API_BASE}/flashcards/${id}`, { headers: getHeaders() }).then(handleResponse),
  createFlashcardDeck: (data) => fetch(`${API_BASE}/flashcards`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  generateFlashcardDeck: (data) => fetch(`${API_BASE}/flashcards/generate`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  updateCardStatus: (id, data) => fetch(`${API_BASE}/flashcards/${id}/card`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  deleteFlashcardDeck: (id) => fetch(`${API_BASE}/flashcards/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),

  // Coding
  runCode: (data) => fetch(`${API_BASE}/coding/run`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  submitCode: (data) => fetch(`${API_BASE}/coding/submit`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  getCodingHistory: () => fetch(`${API_BASE}/coding/history`, { headers: getHeaders() }).then(handleResponse),

  // Mock Tests
  getMockTests: (params) => fetch(`${API_BASE}/mock-tests?${new URLSearchParams(params || {})}`, { headers: getHeaders() }).then(handleResponse),
  getMockTestById: (id) => fetch(`${API_BASE}/mock-tests/${id}`, { headers: getHeaders() }).then(handleResponse),
  createMockTest: (data) => fetch(`${API_BASE}/mock-tests`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  generateMockTest: (data) => fetch(`${API_BASE}/mock-tests/generate`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  submitMockTest: (id, data) => fetch(`${API_BASE}/mock-tests/${id}/submit`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  getMockTestHistory: () => fetch(`${API_BASE}/mock-tests/history`, { headers: getHeaders() }).then(handleResponse),

  // Analytics
  getStudentAnalytics: () => fetch(`${API_BASE}/analytics/student`, { headers: getHeaders() }).then(handleResponse),
  getTeacherAnalytics: () => fetch(`${API_BASE}/analytics/teacher`, { headers: getHeaders() }).then(handleResponse),

  // Admin
  getUsers: (params) => fetch(`${API_BASE}/admin/users?${new URLSearchParams(params || {})}`, { headers: getHeaders() }).then(handleResponse),
  updateUser: (id, data) => fetch(`${API_BASE}/admin/users/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  deleteUser: (id) => fetch(`${API_BASE}/admin/users/${id}`, { method: 'DELETE', headers: getHeaders() }).then(handleResponse),
  getPlatformAnalytics: () => fetch(`${API_BASE}/admin/analytics`, { headers: getHeaders() }).then(handleResponse),

  // Teacher
  getTeacherCourses: () => fetch(`${API_BASE}/teacher/courses`, { headers: getHeaders() }).then(handleResponse),
  createTeacherCourse: (data) => fetch(`${API_BASE}/teacher/courses`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then(handleResponse),
  getStudentPerformance: () => fetch(`${API_BASE}/teacher/students`, { headers: getHeaders() }).then(handleResponse),
};

export default api;

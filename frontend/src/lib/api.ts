// API client to replace Supabase
const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001/api';

class APIClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Projects
  async getProjects() {
    return this.request('/projects');
  }

  async getProject(id: string) {
    return this.request(`/projects/${id}`);
  }

  async createProject(project: any) {
    return this.request('/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    });
  }

  async updateProject(id: string, project: any) {
    return this.request(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(project),
    });
  }

  async deleteProject(id: string) {
    return this.request(`/projects/${id}`, {
      method: 'DELETE',
    });
  }

  // Phases
  async getPhases(projectId: string) {
    return this.request(`/projects/${projectId}/phases`);
  }

  async createPhase(projectId: string, phase: any) {
    return this.request(`/projects/${projectId}/phases`, {
      method: 'POST',
      body: JSON.stringify(phase),
    });
  }

  async updatePhase(phaseId: string, phase: any) {
    return this.request(`/phases/${phaseId}`, {
      method: 'PUT',
      body: JSON.stringify(phase),
    });
  }

  // Tasks
  async getTasks(projectId: string) {
    return this.request(`/projects/${projectId}/tasks`);
  }

  async createTask(projectId: string, task: any) {
    return this.request(`/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }

  async updateTask(taskId: string, task: any) {
    return this.request(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(task),
    });
  }

  async deleteTask(taskId: string) {
    return this.request(`/tasks/${taskId}`, {
      method: 'DELETE',
    });
  }

  // Risks
  async getRisks(projectId: string) {
    return this.request(`/projects/${projectId}/risks`);
  }

  async createRisk(projectId: string, risk: any) {
    return this.request(`/projects/${projectId}/risks`, {
      method: 'POST',
      body: JSON.stringify(risk),
    });
  }

  async updateRisk(riskId: string, risk: any) {
    return this.request(`/risks/${riskId}`, {
      method: 'PUT',
      body: JSON.stringify(risk),
    });
  }

  async deleteRisk(riskId: string) {
    return this.request(`/risks/${riskId}`, {
      method: 'DELETE',
    });
  }

  // Milestones
  async getMilestones(projectId: string) {
    return this.request(`/projects/${projectId}/milestones`);
  }

  async createMilestone(projectId: string, milestone: any) {
    return this.request(`/projects/${projectId}/milestones`, {
      method: 'POST',
      body: JSON.stringify(milestone),
    });
  }

  async updateMilestone(milestoneId: string, milestone: any) {
    return this.request(`/milestones/${milestoneId}`, {
      method: 'PUT',
      body: JSON.stringify(milestone),
    });
  }

  // Documents
  async getDocuments(projectId: string) {
    return this.request(`/projects/${projectId}/documents`);
  }

  async uploadDocument(projectId: string, file: File, category: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    const response = await fetch(`${this.baseURL}/projects/${projectId}/documents/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Upload failed');
    }

    return response.json();
  }

  async deleteDocument(documentId: string) {
    return this.request(`/documents/${documentId}`, {
      method: 'DELETE',
    });
  }

  // Chat
  async getChatMessages(projectId: string) {
    return this.request(`/projects/${projectId}/chat`);
  }

  async createChatMessage(projectId: string, message: any) {
    return this.request(`/projects/${projectId}/chat`, {
      method: 'POST',
      body: JSON.stringify(message),
    });
  }

  // Auth (mock)
  async getUser() {
    return this.request('/auth/user');
  }

  async getSession() {
    return this.request('/auth/session');
  }

  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // Users
  async getUsers() {
    return this.request('/users');
  }

  // Generic data storage
  async saveData(collectionName: string, data: any) {
    return this.request(`/data/${collectionName}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getData(collectionName: string, projectId?: string) {
    const params = projectId ? `?project_id=${projectId}` : '';
    return this.request(`/data/${collectionName}${params}`);
  }
}

export const api = new APIClient(API_URL);
export default api;

export interface MilestoneTask {
  id: string;
  name: string;
  description?: string;
  weight: number;
  completion: number;
}

export interface Milestone {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  dueDate?: string;
  completion: number;
  status: 'pending' | 'in_progress' | 'completed';
  tasks: MilestoneTask[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}
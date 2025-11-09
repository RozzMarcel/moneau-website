export interface ActivityEvent {
  id: string;
  project_id: string;
  type: 'comment' | 'task' | 'document' | 'risk' | 'phase';
  action: string;
  metadata: {
    title?: string;
    [key: string]: any;
  };
  created_at: string;
  user_id?: string;
}
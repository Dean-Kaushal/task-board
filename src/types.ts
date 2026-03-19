export type Task = {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'in_review' | 'done';
  priority?: 'low' | 'normal' | 'high';
  due_date?: string;        // ISO date string
  assignee_id?: string;     // reference to a team member
  created_at: string;       // ISO timestamp
} & Record<string, any>;   // <- add this
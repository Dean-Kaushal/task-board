// src/lib/supabaseTypes.ts

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'in_review' | 'done';
  priority?: 'low' | 'normal' | 'high';
  due_date?: string;
  assignee_id?: string;
  created_at: string;
};

export interface Database {
  tasks: Task[];
}
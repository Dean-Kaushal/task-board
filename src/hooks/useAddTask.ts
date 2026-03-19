import { supabase } from '../lib/supabaseClient';
import { Task } from '../lib/supabaseTypes';

export async function addTask(userId: string, title: string, status: Task['status'] = 'todo'): Promise<Task | null> {
  const { data, error } = await supabase
    .from('tasks')
    .insert([{ user_id: userId, title, status, created_at: new Date().toISOString() }])
    .select();

  if (error) {
    console.error('Error adding task:', error.message);
    return null;
  }

  return data && (data[0] as Task);
}
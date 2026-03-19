import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Task } from '../lib/supabaseTypes';

export function useTasks(userId: string | null) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    async function fetchTasks() {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching tasks:', error);
        setError('Failed to load tasks. Please try again.');
      } else {
        setTasks(data as Task[]);
      }

      setLoading(false);
    }

    fetchTasks();
  }, [userId]);

  return { tasks, setTasks, loading, error };
}
import { Task } from '../types';

type Props = {
  task: Task;
};

export default function TaskCard({ task }: Props) {
  return (
    <div className="bg-white p-3 rounded-xl shadow mb-2">
      <h3 className="font-semibold">{task.title}</h3>

      {task.description && (
        <p className="text-sm text-gray-500">{task.description}</p>
      )}

      <div className="flex justify-between mt-2 text-xs">
        <span className="px-2 py-1 bg-gray-200 rounded">
          {task.priority || 'normal'}
        </span>

        {task.due_date && (
          <span className="text-gray-500">
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
}
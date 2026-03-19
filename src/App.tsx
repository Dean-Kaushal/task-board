import { useEffect, useState } from 'react';
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from 'react-beautiful-dnd';
import { signInGuest } from './lib/auth';
import { useTasks } from './hooks/useTasks';
import { supabase } from './lib/supabaseClient';
import { Task } from './lib/supabaseTypes';

const COLUMNS: Task['status'][] = ['todo', 'in_progress', 'in_review', 'done'];

export default function App() {
  const [userId, setUserId] = useState<string | null>(null);
  const { tasks, setTasks, loading, error } = useTasks(userId);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskPriority, setNewTaskPriority] =
    useState<'low' | 'normal' | 'high'>('normal');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberColor, setNewMemberColor] = useState('#60a5fa');

  const [newTaskAssignee, setNewTaskAssignee] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] =
    useState<'all' | 'low' | 'normal' | 'high'>('all');
  const [filterStatus, setFilterStatus] =
    useState<'all' | Task['status']>('all');

  useEffect(() => {
    async function init() {
      const id = await signInGuest();
      setUserId(id);
    }
    init();
  }, []);

  useEffect(() => {
    if (!userId) return;

    async function fetchMembers() {
      const { data } = await supabase
        .from('team_members')
        .select('*')
        .eq('user_id', userId);

      if (data) setTeamMembers(data);
    }

    fetchMembers();
  }, [userId]);

  // due date helper
  const getDueStatus = (dueDate?: string | null) => {
    if (!dueDate) return 'none';

    const now = new Date();
    const due = new Date(dueDate);

    const diffDays = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays < 0) return 'overdue';
    if (diffDays <= 2) return 'soon';
    return 'normal';
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const overdueTasks = tasks.filter((t) => {
    if (!t.due_date) return false;
    return new Date(t.due_date) < new Date() && t.status !== 'done';
  }).length;

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority =
      filterPriority === 'all' || task.priority === filterPriority;

    const matchesStatus =
      filterStatus === 'all' || task.status === filterStatus;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  const handleAddTask = async () => {
    if (!newTaskTitle || !userId) return;

    const { data, error } = await supabase
      .from('tasks')
      .insert([
        {
          title: newTaskTitle,
          description: newTaskDescription,
          priority: newTaskPriority,
          due_date: newTaskDueDate || null,
          status: 'todo',
          user_id: userId,
          assignee_id: newTaskAssignee || null,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) return console.error(error);

    setTasks((prev) => [...prev, data as Task]);

    setNewTaskTitle('');
    setNewTaskDescription('');
    setNewTaskPriority('normal');
    setNewTaskDueDate('');
    setNewTaskAssignee('');
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination || destination.droppableId === source.droppableId) return;

    const newStatus = destination.droppableId as Task['status'];

    setTasks((prev) =>
      prev.map((task) =>
        task.id === draggableId ? { ...task, status: newStatus } : task
      )
    );

    supabase.from('tasks').update({ status: newStatus }).eq('id', draggableId);
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-300 border-t-gray-600"></div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <h1 className="text-3xl font-semibold text-gray-800 mb-6">
        Task Board
      </h1>

      {/* SUMMARY */}
      <div className="mb-6 flex gap-4 text-sm">
        <div className="bg-white px-3 py-2 rounded-lg border border-gray-200">
          Total: {totalTasks}
        </div>
        <div className="bg-white px-3 py-2 rounded-lg border border-gray-200">
          Completed: {completedTasks}
        </div>
        <div className="bg-white px-3 py-2 rounded-lg border border-gray-200">
          Overdue: {overdueTasks}
        </div>
      </div>

      {/* TASK + TEAM */}
      <div className="flex flex-col lg:flex-row gap-6 mb-6">
        {/* CREATE TASK */}
        <div className="bg-white p-5 rounded-xl shadow-sm max-w-2xl border border-gray-200 w-full">
          <h2 className="text-sm uppercase tracking-wider text-gray-500 mb-3">
            Create Task
          </h2>

          <input
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Task title"
            className="border p-2 rounded w-full mb-2"
          />

          <textarea
            value={newTaskDescription}
            onChange={(e) => setNewTaskDescription(e.target.value)}
            placeholder="Description"
            className="border p-2 rounded w-full mb-2"
          />

          <div className="flex gap-3 mb-2">
            <select
              value={newTaskPriority}
              onChange={(e) =>
                setNewTaskPriority(e.target.value as any)
              }
              className="border p-2 rounded"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>

            <input
              type="date"
              value={newTaskDueDate}
              onChange={(e) => setNewTaskDueDate(e.target.value)}
              className="border p-2 rounded"
            />

            <select
              value={newTaskAssignee}
              onChange={(e) => setNewTaskAssignee(e.target.value)}
              className="border p-2 rounded"
            >
              <option value="">Unassigned</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleAddTask}
            className="bg-gray-800 text-white px-4 py-2 rounded"
          >
            Add Task
          </button>
        </div>

        {/* CREATE TEAM MEMBER */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 w-full lg:max-w-sm">
          <h2 className="text-sm uppercase tracking-wider text-gray-500 mb-3">
            Team Members
          </h2>

          <input
            value={newMemberName}
            onChange={(e) => setNewMemberName(e.target.value)}
            placeholder="Name"
            className="border p-2 rounded w-full mb-2"
          />

          <input
            type="color"
            value={newMemberColor}
            onChange={(e) => setNewMemberColor(e.target.value)}
            className="mb-2"
          />

          <button
            onClick={async () => {
              if (!newMemberName || !userId) return;

              const { data } = await supabase
                .from('team_members')
                .insert([
                  {
                    name: newMemberName,
                    color: newMemberColor,
                    user_id: userId,
                  },
                ])
                .select()
                .single();

              if (data) setTeamMembers((prev) => [...prev, data]);

              setNewMemberName('');
            }}
            className="bg-gray-800 text-white px-4 py-2 rounded"
          >
            Add Member
          </button>
        </div>
      </div>

      {/* BOARD */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-5 overflow-x-auto">
          {COLUMNS.map((col) => (
            <Droppable droppableId={col} key={col}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="min-w-[280px] bg-gray-100 rounded-xl p-4 border border-gray-200"
                >
                  <h2 className="text-xs uppercase tracking-widest text-gray-500 mb-3 text-center font-medium">
                    {col.replace('_', ' ')}
                  </h2>

                  {filteredTasks
                    .filter((t) => t.status === col)
                    .map((task, index) => {
                      const member = teamMembers.find(
                        (m) => m.id === task.assignee_id
                      );

                      const dueStatus = getDueStatus(task.due_date);

                      return (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="bg-white p-3 mb-3 rounded-lg shadow-sm border border-gray-200 hover:shadow transition"
                              style={{
                                ...provided.draggableProps.style,
                                borderLeft: `4px solid ${
                                  task.status === 'todo'
                                    ? '#9ca3af'
                                    : task.status === 'in_progress'
                                    ? '#60a5fa'
                                    : task.status === 'in_review'
                                    ? '#fbbf24'
                                    : '#4ade80'
                                }`,
                              }}
                            >
                              <div className="flex justify-between items-center">
                                <strong className="text-gray-800 text-sm">
                                  {task.title}
                                </strong>

                                <span
                                  className={`text-xs px-2 py-0.5 rounded-full ${
                                    task.priority === 'high'
                                      ? 'bg-red-100 text-red-600'
                                      : task.priority === 'low'
                                      ? 'bg-green-100 text-green-600'
                                      : 'bg-gray-100 text-gray-600'
                                  }`}
                                >
                                  {task.priority}
                                </span>
                              </div>

                              {/* ASSIGNEE */}
                              {member && (
                                <div className="flex items-center gap-2 mt-1 text-xs">
                                  <div
                                    className="w-5 h-5 rounded-full flex items-center justify-center text-white"
                                    style={{
                                      backgroundColor: member.color,
                                    }}
                                  >
                                    {getInitials(member.name)}
                                  </div>
                                  {member.name}
                                </div>
                              )}

                              {/* ✅ DUE DATE BUBBLE (ONLY CHANGE) */}
                              <div className="mt-2">
                                <span
                                  className={`text-xs px-2 py-1 rounded-full inline-block ${
                                    dueStatus === 'overdue'
                                      ? 'bg-red-100 text-red-700'
                                      : dueStatus === 'soon'
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : 'bg-gray-100 text-gray-600'
                                  }`}
                                >
                                  {task.due_date
                                    ? `Due: ${task.due_date}`
                                    : 'No due date'}
                                </span>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      );
                    })}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}
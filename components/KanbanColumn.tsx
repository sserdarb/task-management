
import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { KanbanTask } from './KanbanTask';
import type { Task, Column, User, Id } from '../types';
import { PlusIcon } from './icons/PlusIcon';

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  users: User[];
  currentUser: User;
  updateTask: (task: Task) => void;
  onViewHistory: (taskId: Id) => void;
  onOpenNewTaskModal: () => void;
  deleteTask: (taskId: Id) => void;
  archiveTask: (taskId: Id) => void;
  onSendCompletionEmail: (task: Task) => void;
  onSetEditingTask: (task: Task | null) => void;
  onAddTaskToCalendar: (task: Task) => void;
  t: (key: string) => string;
  onTaskContextMenu: (e: React.MouseEvent, taskId: Id, task: Task) => void;
  onTaskClick: (task: Task) => void;
  onToggleWatch?: (task: Task) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({ column, tasks, users, currentUser, updateTask, onViewHistory, onOpenNewTaskModal, deleteTask, archiveTask, onSendCompletionEmail, onSetEditingTask, onAddTaskToCalendar, t, onTaskContextMenu, onTaskClick, onToggleWatch }) => {
  const { setNodeRef } = useDroppable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    },
  });

  const columnTitles: Record<string, string> = {
    'To Do': t('kanban.todo'),
    'In Progress': t('kanban.inprogress'),
    'Done': t('kanban.done'),
  }

  return (
    <div
      ref={setNodeRef}
      className="flex flex-col bg-slate-100 rounded-xl shadow-sm h-full"
    >
      <div className={`p-4 font-bold text-lg text-on-surface border-b-4 ${column.color} rounded-t-xl bg-surface flex justify-between items-center`}>
        <div>
          {columnTitles[column.title] || column.title}
          <span className="ml-2 text-sm font-medium bg-slate-200 text-slate-600 px-2 py-1 rounded-full">{tasks.length}</span>
        </div>
        {column.id === 'todo' && (
          <button 
            onClick={onOpenNewTaskModal}
            className="flex items-center space-x-1 text-sm bg-primary text-white px-3 py-1 rounded-md hover:bg-indigo-700 transition-colors"
            aria-label={t('kanban.addNewTask')}
          >
            <PlusIcon />
            <span>{t('common.addTask')}</span>
          </button>
        )}
      </div>
      <div className="p-4 space-y-4 overflow-y-auto flex-1">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <KanbanTask 
              key={task.id} 
              task={task} 
              users={users} 
              currentUser={currentUser}
              updateTask={updateTask} 
              onViewHistory={onViewHistory}
              deleteTask={deleteTask}
              archiveTask={archiveTask} 
              onSendCompletionEmail={onSendCompletionEmail}
              onSetEditingTask={onSetEditingTask}
              onAddTaskToCalendar={onAddTaskToCalendar}
              t={t}
              onContextMenu={onTaskContextMenu}
              onTaskClick={onTaskClick}
              onToggleWatch={onToggleWatch}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
};

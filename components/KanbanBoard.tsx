
import React from 'react';
import { KanbanColumn } from './KanbanColumn';
import type { Task, Column, User, ColumnId, Id } from '../types';

interface KanbanBoardProps {
  columns: Map<ColumnId, Column>;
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

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ columns, tasks, users, currentUser, updateTask, onViewHistory, onOpenNewTaskModal, deleteTask, archiveTask, onSendCompletionEmail, onSetEditingTask, onAddTaskToCalendar, t, onTaskContextMenu, onTaskClick, onToggleWatch }) => {
  const columnOrder: ColumnId[] = ['todo', 'inprogress', 'done'];

  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
      {/* Responsive Grid: Stacks on mobile, 3 columns on desktop. Min-width applied only to md+ to prevent mobile overflow */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full md:min-w-[1000px]">
        {columnOrder.map(colId => {
          const column = columns.get(colId);
          if (!column) return null;
          const columnTasks = tasks.filter(task => task.columnId === colId);
          return (
              <KanbanColumn
                key={colId}
                column={column}
                tasks={columnTasks}
                users={users}
                currentUser={currentUser}
                updateTask={updateTask}
                onViewHistory={onViewHistory}
                onOpenNewTaskModal={onOpenNewTaskModal}
                deleteTask={deleteTask}
                archiveTask={archiveTask}
                onSendCompletionEmail={onSendCompletionEmail}
                onSetEditingTask={onSetEditingTask}
                onAddTaskToCalendar={onAddTaskToCalendar}
                t={t}
                onTaskContextMenu={onTaskContextMenu}
                onTaskClick={onTaskClick}
                onToggleWatch={onToggleWatch}
              />
          );
        })}
      </div>
    </main>
  );
};

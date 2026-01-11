import React from 'react';
import type { Task, User, Id } from '../types';
import { ArchiveRestoreIcon } from './icons/ArchiveRestoreIcon';
import { UserIcon } from './icons/UserIcon';

interface ArchivedTasksViewProps {
  tasks: Task[];
  users: User[];
  onUnarchive: (taskId: Id) => void;
  t: (key: string) => string;
}

export const ArchivedTasksView: React.FC<ArchivedTasksViewProps> = ({ tasks, users, onUnarchive, t }) => {
  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto bg-slate-50">
      <div className="max-w-4xl mx-auto">
        {tasks.length === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-xl font-semibold text-muted">{t('archive.noTasksTitle')}</h2>
            <p className="text-muted mt-2">{t('archive.noTasksSubtitle')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map(task => {
              const assignee = users.find(u => u.id === task.assigneeId);
              return (
                <div key={task.id} className="bg-surface p-4 rounded-lg shadow-sm border border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-on-surface">{task.title}</h3>
                    <p className="text-sm text-muted break-words max-w-lg truncate">{task.content}</p>
                    <div className="flex items-center space-x-4 text-xs text-muted mt-2">
                      {assignee ? (
                        <div className="flex items-center space-x-1">
                          <img src={assignee.avatarUrl} alt={assignee.name} className="w-4 h-4 rounded-full" />
                          <span>{assignee.name}</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-1">
                          <UserIcon />
                          <span>{t('common.unassigned')}</span>
                        </div>
                      )}
                      {task.dueDate && <span>{t('task.due')}: {new Date(task.dueDate).toLocaleDateString()}</span>}
                    </div>
                  </div>
                  <button 
                    onClick={() => onUnarchive(task.id)}
                    className="flex items-center space-x-2 text-sm bg-secondary text-white px-3 py-2 rounded-md hover:bg-green-600 transition-colors"
                    aria-label={t('archive.restoreTaskAria').replace('{taskTitle}', task.title)}
                  >
                    <ArchiveRestoreIcon />
                    <span>{t('archive.restore')}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

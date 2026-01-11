
import React from 'react';
import type { Task, TaskHistoryEvent, User } from '../types';
import { XIcon } from './icons/XIcon';

interface TaskHistoryModalProps {
  task: Task;
  history: TaskHistoryEvent[];
  users: User[];
  onClose: () => void;
  t: (key: string) => string;
}

const timeSince = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " year(s) ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " month(s) ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " day(s) ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hour(s) ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minute(s) ago";
    return Math.floor(seconds) + " second(s) ago";
}


export const TaskHistoryModal: React.FC<TaskHistoryModalProps> = ({ task, history, users, onClose, t }) => {
    const taskEvents = history
        .filter(event => event.taskId === task.id)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-surface rounded-lg shadow-2xl w-full max-w-lg flex flex-col max-h-[80vh]"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-on-surface truncate pr-4">
                        {t('history.title')}: <span className="font-bold">{task.title}</span>
                    </h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 text-muted">
                        <XIcon />
                    </button>
                </div>
                <div className="p-4 overflow-y-auto">
                    {taskEvents.length === 0 ? (
                        <p className="text-center text-muted p-6">{t('history.noHistory')}</p>
                    ) : (
                        <ul className="space-y-4">
                            {taskEvents.map(event => {
                                const user = users.find(u => u.id === event.userId);
                                return (
                                    <li key={event.id} className="flex items-start space-x-3">
                                        <img 
                                            src={user?.avatarUrl || ''} 
                                            alt={user?.name} 
                                            className="w-8 h-8 rounded-full mt-1"
                                        />
                                        <div>
                                            <p className="text-sm text-on-surface">
                                                <span className="font-semibold">{user?.name || t('common.system')}</span> {event.details}
                                            </p>
                                            <p className="text-xs text-muted">{timeSince(event.timestamp)}</p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
                 <div className="p-3 border-t border-slate-200 text-right">
                    <button onClick={onClose} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-200 transition-colors">
                        {t('common.close')}
                    </button>
                </div>
            </div>
        </div>
    );
};

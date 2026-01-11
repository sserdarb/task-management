
import React, { useState, useEffect } from 'react';
import type { User, Id } from '../types';
import { XIcon } from './icons/XIcon';

interface NewTaskModalProps {
  users: User[];
  currentUser: User | null;
  onClose: () => void;
  onAddTask: (taskData: { title: string, content: string, assigneeId: Id | null, sourceInboxItemId?: string }) => void;
  t: (key: string) => string;
  initialData?: { title: string; content: string, sourceInboxItemId?: string };
}

export const NewTaskModal: React.FC<NewTaskModalProps> = ({ users, currentUser, onClose, onAddTask, t, initialData }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [assigneeId, setAssigneeId] = useState<Id | null>(null);
  const [sourceInboxItemId, setSourceInboxItemId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (initialData) {
        setTitle(initialData.title);
        setContent(initialData.content);
        setSourceInboxItemId(initialData.sourceInboxItemId);
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({ title, content, assigneeId, sourceInboxItemId });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="bg-surface rounded-lg shadow-2xl w-full max-w-lg flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-on-surface">{t('newTaskModal.title')}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 text-muted">
            <XIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-on-surface mb-1">{t('common.title')} <span className="text-red-500">*</span></label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate-900"
                required
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-on-surface mb-1">{t('common.content')}</label>
              <textarea
                id="content"
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={6}
                className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary resize-none bg-white text-slate-900"
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                  <label htmlFor="assignee" className="block text-sm font-medium text-on-surface">{t('common.assignTo')}</label>
                  {currentUser && (
                      <button 
                        type="button" 
                        onClick={() => setAssigneeId(currentUser.id)}
                        className="text-xs text-primary hover:text-indigo-700 font-medium"
                      >
                          {t('common.assignToMe')}
                      </button>
                  )}
              </div>
              <select
                id="assignee"
                value={assigneeId === null ? 'unassigned' : assigneeId}
                onChange={e => setAssigneeId(e.target.value === 'unassigned' ? null : e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate-900"
              >
                <option value="unassigned">{t('common.unassigned')}</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="p-4 border-t border-slate-200 flex justify-end items-center space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-200 transition-colors"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="bg-primary text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors disabled:bg-indigo-300 disabled:cursor-not-allowed"
            >
              {t('newTaskModal.createTask')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

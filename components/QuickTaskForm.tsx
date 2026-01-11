
import React, { useState, useEffect } from 'react';
import type { Id, Task, User } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';

interface QuickTaskFormProps {
  users: User[];
  currentUser: User | null;
  onAddTask: (taskData: { title: string, content: string, assigneeId: Id | null, fileName?: string }) => void;
  onUpdateTask: (task: Task) => void;
  onEnhanceTask: (title: string, description: string) => Promise<string>;
  editingTask: Task | null;
  onSetEditingTask: (task: Task | null) => void;
  t: (key: string) => string;
}

export const QuickTaskForm: React.FC<QuickTaskFormProps> = ({ users, currentUser, onAddTask, onUpdateTask, onEnhanceTask, editingTask, onSetEditingTask, t }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [assigneeId, setAssigneeId] = useState<Id | null>(null);
  const [dueDate, setDueDate] = useState('');

  const isEditing = !!editingTask;

  useEffect(() => {
    if (isEditing) {
      setIsExpanded(true);
      setTitle(editingTask.title);
      setContent(editingTask.content || '');
      setAssigneeId(editingTask.assigneeId);
      setDueDate(editingTask.dueDate ? editingTask.dueDate.split('T')[0] : '');
      setFile(null);
    }
  }, [editingTask]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleEnhance = async () => {
    if (!title && !content) {
      alert(t('quickTask.enhanceAlert'));
      return;
    }
    setIsEnhancing(true);
    try {
      const enhancedContent = await onEnhanceTask(title, content);
      setContent(enhancedContent);
    } catch (error) {
      console.error(error);
    } finally {
      setIsEnhancing(false);
    }
  };
  
  const resetForm = () => {
      setTitle('');
      setContent('');
      setFile(null);
      setAssigneeId(null);
      setDueDate('');
      setIsExpanded(false);
      onSetEditingTask(null);
  };
  
  const handleCancel = () => {
      resetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!title.trim()) return;

      if (isEditing) {
          onUpdateTask({
              ...editingTask,
              title: title.trim(),
              content,
              assigneeId,
              dueDate: dueDate ? new Date(dueDate).toISOString() : null,
              fileName: file ? file.name : editingTask.fileName,
          });
      } else {
          onAddTask({ title: title.trim(), content, assigneeId: null, fileName: file?.name });
      }
      resetForm();
  };
  
  const showForm = isExpanded || isEditing;

  if (!showForm) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="w-full flex items-center justify-center space-x-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
      >
        <PlusIcon />
        <span>{t('quickTask.createNewTask')}</span>
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="quick-title" className="block text-sm font-medium text-on-surface mb-1">{t('common.title')}</label>
        <input
          id="quick-title"
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder={t('quickTask.titlePlaceholder')}
          className="w-full p-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate-900 placeholder:text-slate-400 focus:bg-white"
          required
          autoFocus
        />
      </div>
      <div>
        <label htmlFor="quick-content" className="block text-sm font-medium text-on-surface mb-1">{t('common.description')}</label>
        <div className="relative">
          <textarea
            id="quick-content"
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={3}
            placeholder={t('quickTask.descriptionPlaceholder')}
            className="w-full p-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary resize-none bg-white text-slate-900 placeholder:text-slate-400 focus:bg-white"
          />
          <button
            type="button"
            onClick={handleEnhance}
            disabled={isEnhancing}
            className="absolute bottom-2 right-2 p-1 bg-amber-100 text-amber-700 rounded-full hover:bg-amber-200 disabled:opacity-50"
            title={t('quickTask.enhanceWithAI')}
          >
            {isEnhancing ? 
                <div className="w-4 h-4 border-2 border-amber-700 border-t-transparent rounded-full animate-spin"></div> :
                <SparklesIcon />
            }
          </button>
        </div>
      </div>
      {isEditing && (
        <>
            <div>
              <div className="flex justify-between items-center mb-1">
                  <label htmlFor="quick-assignee" className="block text-sm font-medium text-on-surface">{t('common.assignTo')}</label>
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
                id="quick-assignee"
                value={assigneeId === null ? 'unassigned' : assigneeId}
                onChange={e => setAssigneeId(e.target.value === 'unassigned' ? null : e.target.value)}
                className="w-full p-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate-900"
              >
                <option value="unassigned">{t('common.unassigned')}</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
            </div>
            <div>
                <label htmlFor="quick-due-date" className="block text-sm font-medium text-on-surface mb-1">{t('common.dueDate')}</label>
                <input 
                    id="quick-due-date"
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full p-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate-900"
                />
            </div>
        </>
      )}
       <div>
         <label htmlFor="quick-file" className="w-full flex items-center justify-center space-x-2 text-sm border border-slate-300 text-slate-600 px-3 py-2 rounded-md hover:bg-slate-50 transition-colors cursor-pointer bg-white">
            <PaperclipIcon />
            <span>{file ? file.name : (isEditing && editingTask.fileName) ? editingTask.fileName : t('common.addFile')}</span>
        </label>
        <input
          id="quick-file"
          type="file"
          onChange={handleFileChange}
          className="hidden"
        />
       </div>

      <div className="flex items-center justify-end space-x-2">
        <button
          type="button"
          onClick={handleCancel}
          className="bg-slate-100 text-slate-700 px-3 py-2 text-sm rounded-md hover:bg-slate-200 transition-colors"
        >
          {t('common.cancel')}
        </button>
        <button
          type="submit"
          disabled={!title.trim()}
          className="bg-primary text-white px-3 py-2 text-sm rounded-md hover:bg-indigo-700 transition-colors disabled:bg-indigo-300"
        >
          {isEditing ? t('quickTask.updateTask') : t('quickTask.addTask')}
        </button>
      </div>
    </form>
  );
};

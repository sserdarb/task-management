
import { geminiIstemcisi } from '../services/gemini';
import React, { useState } from 'react';
import type { Task, User, Column, ColumnId, Subtask, Comment, TaskHistoryEvent, Language, Id } from '../types';
import { XIcon } from './icons/XIcon';
import { UserIcon } from './icons/UserIcon';
import { ClockIcon } from './icons/ClockIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { CheckSquareIcon } from './icons/CheckSquareIcon';
import { PlusIcon } from './icons/PlusIcon';
import { CommentIcon } from './icons/CommentIcon';
import { SendIcon } from './icons/SendIcon';
import { MailIcon } from './icons/MailIcon';
import { EyeIcon } from './icons/EyeIcon';
import { ActivityIcon } from './icons/ActivityIcon';
import { LayoutGridIcon } from './icons/LayoutGridIcon';
import { TranslateIcon } from './icons/TranslateIcon';
import { TrashIcon } from './icons/TrashIcon';
import { GoogleGenAI } from "@google/genai";

interface TaskDetailModalProps {
  task: Task;
  users: User[];
  columns: Map<ColumnId, Column>;
  currentUser: User | null;
  onClose: () => void;
  updateTask: (task: Task) => void;
  t: (key: string) => string;
  onSendStatusEmail?: (task: Task) => void;
  history?: TaskHistoryEvent[];
  onToggleWatch?: () => void;
  language: Language;
  deleteTask?: (taskId: Id) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, users, columns, currentUser, onClose, updateTask, t, onSendStatusEmail, history = [], onToggleWatch, language, deleteTask }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'workflow'>('details');
  const assignee = users.find(u => u.id === task.assigneeId);
  const column = columns.get(task.columnId);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newComment, setNewComment] = useState('');

  const isWatching = currentUser && task.watchers?.includes(currentUser.id);

  // Translation State
  const [isTranslating, setIsTranslating] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [translatedData, setTranslatedData] = useState<{title: string, content: string} | null>(null);

  const handleAddSubtask = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newSubtaskTitle.trim()) return;
      
      const newSubtask: Subtask = {
          id: Date.now().toString(),
          title: newSubtaskTitle.trim(),
          completed: false,
      };

      const updatedSubtasks = [...(task.subtasks || []), newSubtask];
      updateTask({ ...task, subtasks: updatedSubtasks });
      setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (subtaskId: string) => {
      const updatedSubtasks = (task.subtasks || []).map(st => 
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
      );
      updateTask({ ...task, subtasks: updatedSubtasks });
  };

  const handleDeleteSubtask = (subtaskId: string) => {
      const updatedSubtasks = (task.subtasks || []).filter(st => st.id !== subtaskId);
      updateTask({ ...task, subtasks: updatedSubtasks });
  };

  const handleAddComment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newComment.trim() || !currentUser) return;
      
      const comment: Comment = {
          id: Date.now().toString(),
          userId: currentUser.id,
          content: newComment.trim(),
          timestamp: new Date()
      };
      
      const updatedComments = [...(task.comments || []), comment];
      updateTask({ ...task, comments: updatedComments });
      setNewComment('');
  };

  const handleDelete = () => {
      if (window.confirm(t('common.confirmDelete'))) {
          deleteTask?.(task.id);
          onClose();
      }
  };

  const handleTranslate = async () => {
      if (showTranslation) {
          setShowTranslation(false);
          return;
      }

      if (translatedData) {
          setShowTranslation(true);
          return;
      }

      setIsTranslating(true);
      try {
          const ai = geminiIstemcisi();
          const prompt = `Translate the following task title and content to ${language === 'tr' ? 'Turkish' : language === 'de' ? 'German' : language === 'sv' ? 'Swedish' : 'English'}. Return only JSON with keys "title" and "content".
          
          Title: ${task.title}
          Content: ${task.content}
          `;

          const response = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: prompt,
              config: { responseMimeType: "application/json" }
          });
          
          if (response.text) {
              const data = JSON.parse(response.text);
              setTranslatedData(data);
              setShowTranslation(true);
          } else {
             throw new Error("No response text");
          }
      } catch (error) {
          console.error("Translation failed", error);
          alert(t('common.translationError'));
      } finally {
          setIsTranslating(false);
      }
  };

  // Merge history and comments for workflow view
  const workflowItems = [
      ...history.map(h => ({ type: 'history' as const, date: h.timestamp, data: h })),
      ...(task.comments || []).map(c => ({ type: 'comment' as const, date: new Date(c.timestamp), data: c }))
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const displayTitle = showTranslation && translatedData ? translatedData.title : task.title;
  const displayContent = showTranslation && translatedData ? translatedData.content : (task.content || t('task.noDescription'));

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={onClose}
        aria-modal="true"
        role="dialog"
    >
      <div 
        className="bg-surface rounded-lg shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-on-surface truncate pr-4 flex-1">{displayTitle}</h2>
          <div className="flex items-center space-x-2">
            <button
                onClick={handleTranslate}
                disabled={isTranslating}
                className={`p-2 rounded-full transition-colors ${showTranslation ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500 hover:text-primary'}`}
                title={showTranslation ? t('common.showOriginal') : t('common.translate')}
            >
                {isTranslating ? (
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    <TranslateIcon />
                )}
            </button>

            {onToggleWatch && currentUser && (
                <button 
                    onClick={onToggleWatch}
                    className={`p-2 rounded-full transition-colors ${isWatching ? 'bg-primary text-white' : 'bg-slate-100 text-slate-500 hover:text-primary'}`}
                    title={isWatching ? t('task.unwatch') : t('task.watch')}
                >
                    <EyeIcon />
                </button>
            )}
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-muted">
                <XIcon />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 px-4 space-x-6">
            <button 
                onClick={() => setActiveTab('details')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors flex items-center space-x-2 ${activeTab === 'details' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <LayoutGridIcon width={16} height={16} />
                <span>{t('task.detailsTab')}</span>
            </button>
            <button 
                onClick={() => setActiveTab('workflow')}
                className={`py-3 text-sm font-medium border-b-2 transition-colors flex items-center space-x-2 ${activeTab === 'workflow' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
                <ActivityIcon width={16} height={16} />
                <span>{t('task.workflowTab')}</span>
            </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 text-slate-900 bg-white">
          {activeTab === 'details' ? (
              <div className="space-y-6">
                <div>
                    <h3 className="font-semibold text-sm text-muted mb-2">{t('common.description')}</h3>
                    <p className="text-on-surface whitespace-pre-wrap">{displayContent}</p>
                </div>

                {/* Subtasks Section */}
                <div className="pt-4 border-t border-slate-100">
                    <h3 className="font-semibold text-sm text-muted mb-2">{t('common.subtasks')}</h3>
                    <div className="space-y-2 mb-3">
                        {(task.subtasks || []).map(subtask => (
                            <div key={subtask.id} className="flex items-center group">
                                <input 
                                    type="checkbox"
                                    checked={subtask.completed}
                                    onChange={() => handleToggleSubtask(subtask.id)}
                                    className="mr-3 h-4 w-4 text-primary rounded border-slate-300 focus:ring-primary cursor-pointer"
                                />
                                <span className={`flex-1 text-sm ${subtask.completed ? 'line-through text-slate-400' : 'text-on-surface'}`}>
                                    {subtask.title}
                                </span>
                                <button 
                                    onClick={() => handleDeleteSubtask(subtask.id)}
                                    className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                >
                                    <XIcon />
                                </button>
                            </div>
                        ))}
                    </div>
                    <form onSubmit={handleAddSubtask} className="flex space-x-2">
                        <input 
                            type="text"
                            value={newSubtaskTitle}
                            onChange={e => setNewSubtaskTitle(e.target.value)}
                            placeholder={t('common.addSubtask') + '...'}
                            className="flex-1 text-sm p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate-900"
                        />
                        <button 
                            type="submit"
                            disabled={!newSubtaskTitle.trim()}
                            className="bg-slate-100 text-slate-700 p-2 rounded-md hover:bg-slate-200 disabled:opacity-50"
                        >
                            <PlusIcon />
                        </button>
                    </form>
                </div>
                
                {/* Comments Section */}
                <div className="pt-4 border-t border-slate-100">
                    <h3 className="font-semibold text-sm text-muted mb-2 flex items-center">
                        <CommentIcon width={16} height={16} className="mr-2" />
                        {t('common.comments')} ({task.comments?.length || 0})
                    </h3>
                    
                    <div className="space-y-4 mb-4">
                        {(!task.comments || task.comments.length === 0) && (
                            <p className="text-xs text-muted italic">{t('task.noComments')}</p>
                        )}
                        {task.comments?.map(comment => {
                            const user = users.find(u => u.id === comment.userId);
                            return (
                                <div key={comment.id} className="flex space-x-3">
                                    {user ? (
                                        <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full" />
                                    ) : (
                                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-muted"><UserIcon /></div>
                                    )}
                                    <div className="flex-1 bg-slate-50 p-3 rounded-md">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-semibold text-sm text-on-surface">{user ? user.name : t('common.system')}</span>
                                            <span className="text-xs text-muted">{new Date(comment.timestamp).toLocaleString()}</span>
                                        </div>
                                        <p className="text-sm text-slate-700 whitespace-pre-wrap">{comment.content}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {currentUser && (
                        <form onSubmit={handleAddComment} className="flex space-x-2">
                            <input 
                                type="text"
                                value={newComment}
                                onChange={e => setNewComment(e.target.value)}
                                placeholder={t('task.writeComment')}
                                className="flex-1 text-sm p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate-900"
                            />
                            <button 
                                type="submit"
                                disabled={!newComment.trim()}
                                className="bg-primary text-white p-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
                            >
                                <SendIcon width={16} height={16} />
                            </button>
                        </form>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                    <div className="col-span-2 md:col-span-1">
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold text-sm text-muted">{t('common.assignee')}</h3>
                        {currentUser && (
                            <button 
                                onClick={() => updateTask({...task, assigneeId: currentUser.id})}
                                className="text-xs text-primary hover:text-indigo-700"
                            >
                                {t('common.assignToMe')}
                            </button>
                        )}
                    </div>
                    <div className="flex items-center space-x-2">
                        {assignee ? (
                        <img src={assignee.avatarUrl} alt={assignee.name} className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-muted"><UserIcon /></div>
                        )}
                        <select
                            value={task.assigneeId || 'unassigned'}
                            onChange={(e) => {
                                const val = e.target.value;
                                updateTask({ ...task, assigneeId: val === 'unassigned' ? null : val });
                            }}
                            className="flex-1 p-2 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate-900"
                        >
                            <option value="unassigned">{t('common.unassigned')}</option>
                            {users.map(user => (
                                <option key={user.id} value={user.id}>{user.name}</option>
                            ))}
                        </select>
                    </div>
                    </div>
                    <div>
                    <h3 className="font-semibold text-sm text-muted mb-2">{t('common.status')}</h3>
                    {column && (
                        <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${column.color.replace('border-', 'bg-')}`}></div>
                        <span>{column.title}</span>
                        </div>
                    )}
                    </div>
                    <div>
                    <h3 className="font-semibold text-sm text-muted mb-2">{t('common.dueDate')}</h3>
                    <div className="flex items-center space-x-2">
                        <CalendarIcon />
                        <span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : t('task.noDueDate')}</span>
                    </div>
                    </div>
                    <div>
                    <h3 className="font-semibold text-sm text-muted mb-2">{t('common.timeTracking')}</h3>
                    <div className="flex items-center space-x-2">
                        <ClockIcon />
                        <span>{task.loggedHours}h / {task.estimatedHours}h</span>
                    </div>
                    </div>
                </div>
              </div>
          ) : (
              <div className="relative pl-4 border-l-2 border-slate-200 space-y-8">
                  {workflowItems.length === 0 ? (
                      <p className="text-sm text-muted italic pl-4">{t('history.noHistory')}</p>
                  ) : (
                      workflowItems.map((item, index) => {
                        const isComment = item.type === 'comment';
                        const userId = isComment ? (item.data as Comment).userId : (item.data as TaskHistoryEvent).userId;
                        const user = users.find(u => u.id === userId);
                        
                        return (
                            <div key={index} className="relative pl-6">
                                {/* Dot on timeline */}
                                <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${isComment ? 'bg-blue-500' : 'bg-slate-400'}`}></div>
                                
                                <div className="flex items-center space-x-2 mb-1">
                                    <span className="font-semibold text-sm text-slate-800">{user ? user.name : t('common.system')}</span>
                                    <span className="text-xs text-slate-500">{item.date.toLocaleString()}</span>
                                </div>
                                
                                {isComment ? (
                                    <div className="bg-blue-50 p-3 rounded-lg text-sm text-slate-700">
                                        <p>{(item.data as Comment).content}</p>
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-600">{(item.data as TaskHistoryEvent).details}</p>
                                )}
                            </div>
                        );
                      })
                  )}
              </div>
          )}
        </div>

        <div className="p-3 border-t border-slate-200 flex items-center justify-between">
            {deleteTask && (
                <button 
                    onClick={handleDelete}
                    className="flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-md transition-colors text-sm font-medium"
                >
                    <TrashIcon />
                    <span>{t('common.delete')}</span>
                </button>
            )}
            <div className="flex items-center space-x-2 ml-auto">
                {onSendStatusEmail && (
                    <button 
                        onClick={() => onSendStatusEmail(task)}
                        className="flex items-center space-x-2 text-sm bg-white border border-slate-300 text-slate-700 px-3 py-2 rounded-md hover:bg-slate-50 transition-colors"
                    >
                        <MailIcon width={16} height={16} />
                        <span>{t('task.sendStatusEmail')}</span>
                    </button>
                )}
                <button onClick={onClose} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-200 transition-colors">
                    {t('common.close')}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

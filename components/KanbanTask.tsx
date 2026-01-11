
import React, { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task, User, Id, Comment } from '../types';
import { ClockIcon } from './icons/ClockIcon';
import { UserIcon } from './icons/UserIcon';
import { MoreHorizontalIcon } from './icons/MoreHorizontalIcon';
import { SendIcon } from './icons/SendIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { HistoryIcon } from './icons/HistoryIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { GoogleCalendarIcon } from './icons/GoogleCalendarIcon';
import { CheckSquareIcon } from './icons/CheckSquareIcon';
import { PlusIcon } from './icons/PlusIcon';
import { XIcon } from './icons/XIcon';
import { CommentIcon } from './icons/CommentIcon';
import { EyeIcon } from './icons/EyeIcon';

interface KanbanTaskProps {
  task: Task;
  users: User[];
  currentUser: User;
  updateTask?: (task: Task) => void;
  onViewHistory?: (taskId: Id) => void;
  deleteTask?: (taskId: Id) => void;
  archiveTask?: (taskId: Id) => void;
  onSendCompletionEmail?: (task: Task) => void;
  onSetEditingTask?: (task: Task | null) => void;
  onAddTaskToCalendar?: (task: Task) => void;
  isOverlay?: boolean;
  t: (key: string) => string;
  onContextMenu?: (e: React.MouseEvent, taskId: Id, task: Task) => void;
  onTaskClick?: (task: Task) => void;
  onToggleWatch?: (task: Task) => void;
}

export const KanbanTask: React.FC<KanbanTaskProps> = ({ task, users, currentUser, updateTask, onViewHistory, deleteTask, archiveTask, onSendCompletionEmail, onSetEditingTask, onAddTaskToCalendar, isOverlay, t, onContextMenu, onTaskClick, onToggleWatch }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAssignMenuOpen, setIsAssignMenuOpen] = useState(false);
  const [showAssigneeSelect, setShowAssigneeSelect] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  
  const menuRef = useRef<HTMLDivElement>(null);
  const assignMenuRef = useRef<HTMLDivElement>(null);
  const assigneeSelectRef = useRef<HTMLDivElement>(null);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
    disabled: !updateTask,
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (assignMenuRef.current && !assignMenuRef.current.contains(event.target as Node)) {
        setIsAssignMenuOpen(false);
      }
      if (assigneeSelectRef.current && !assigneeSelectRef.current.contains(event.target as Node)) {
        setShowAssigneeSelect(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.3 : 1,
    ...(isOverlay && { 
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.1)', 
        transform: `${CSS.Transform.toString(transform)} scale(1.03) rotate(2deg)`,
        zIndex: 50,
        opacity: 1,
        borderColor: '#4f46e5',
    }),
  };

  const assignee = users.find(user => user.id === task.assigneeId);
  const companyUsers = users.filter(u => u.companyId === currentUser.companyId);
  const watchers = users.filter(u => task.watchers?.includes(u.id));
  const isWatching = task.watchers?.includes(currentUser.id);

  const getDueDateStatus = (dueDate: string | null, columnId: string) => {
    if (!dueDate) return { textClass: '', dotClass: '', statusText: '' };
    if (columnId === 'done') return { textClass: 'text-muted', dotClass: 'bg-slate-400', statusText: t('task.completed') };
    const now = new Date();
    const due = new Date(dueDate);
    if (due.getTime() < now.getTime()) return { textClass: 'text-red-500 font-semibold', dotClass: 'bg-red-500', statusText: t('task.overdue') };
    if (due.getTime() - now.getTime() < 24 * 60 * 60 * 1000) return { textClass: 'text-amber-500 font-semibold', dotClass: 'bg-amber-500', statusText: t('task.dueSoon') };
    return { textClass: 'text-muted', dotClass: 'bg-green-500', statusText: t('task.onTrack') };
  };

  const dueDateStatus = getDueDateStatus(task.dueDate, task.columnId);
  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter(st => st.completed).length || 0;
  const subtaskProgress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  const handleCardContextMenu = (e: React.MouseEvent) => {
      if (onContextMenu) {
          onContextMenu(e, task.id, task);
      }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-surface p-4 rounded-xl border flex flex-col justify-between min-h-[11rem] touch-none select-none transition-all duration-300 ease-out ${isOverlay ? 'cursor-grabbing border-primary ring-2 ring-primary ring-offset-2' : 'border-slate-200 cursor-grab hover:shadow-xl hover:border-indigo-400 hover:-translate-y-1 shadow-sm'} ${isDragging && !isOverlay ? 'opacity-30' : 'opacity-100'}`}
      onClick={() => !isOverlay && onTaskClick?.(task)}
      onContextMenu={handleCardContextMenu}
    >
      <div>
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-on-surface break-words">{task.title}</h3>
          <div className="flex items-center -mr-2">
             <button className="text-muted hover:text-on-surface p-1 rounded-full hover:bg-slate-100 transition-colors" onClick={(e) => { e.stopPropagation(); onViewHistory?.(task.id); }}>
                <HistoryIcon />
            </button>
            <div className="relative" ref={menuRef}>
                <button onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }} className="text-muted hover:text-on-surface p-1 rounded-full hover:bg-slate-100 transition-colors">
                    <MoreHorizontalIcon />
                </button>
                {isMenuOpen && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-surface rounded-md shadow-lg border z-10 py-1" onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>
                        <button onClick={(e) => { e.stopPropagation(); onToggleWatch?.(task); setIsMenuOpen(false); }} className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-slate-50">
                            <EyeIcon width={14} height={14} />
                            <span>{isWatching ? t('task.unwatch') : t('task.watch')}</span>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setShowSubtasks(true); setIsMenuOpen(false); }} className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-slate-50">
                            <CheckSquareIcon />
                            <span>{t('common.subtasks')}</span>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); onAddTaskToCalendar?.(task); setIsMenuOpen(false); }} className="flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-slate-50">
                            <GoogleCalendarIcon width={16} height={16} />
                            <span>{t('task.addToCalendar')}</span>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); if (window.confirm(t('common.confirmDelete'))) deleteTask?.(task.id); }} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">{t('common.delete')}</button>
                    </div>
                )}
            </div>
          </div>
        </div>
        <p className="text-sm text-muted mb-4 break-words line-clamp-3">{task.content}</p>
        {totalSubtasks > 0 && (
            <div className="mb-4">
                <div className="flex justify-between items-center text-xs mb-1 text-slate-500">
                    <span>{t('common.subtasks')}</span>
                    <span>{Math.round(subtaskProgress)}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div className="h-full bg-secondary transition-all duration-500 ease-out rounded-full" style={{ width: `${subtaskProgress}%` }} />
                </div>
            </div>
        )}
      </div>
      <div>
        <div className="flex flex-wrap gap-2 mb-2">
            {(task.fileName || task.fileUrl) && (
                <div className="flex items-center space-x-2 text-xs text-muted bg-slate-50 px-2 py-1 rounded">
                    <PaperclipIcon />
                    <span className="truncate max-w-[100px]">{task.fileName || t('common.file')}</span>
                </div>
            )}
            <div className="flex items-center space-x-1 text-xs text-muted bg-slate-50 px-2 py-1 rounded">
                <CommentIcon width={14} height={14} />
                <span>{task.comments?.length || 0}</span>
            </div>
        </div>
        {task.dueDate && (
            <div className={`flex items-center space-x-2 text-xs mb-2 ${dueDateStatus.textClass}`}>
              <CalendarIcon />
              <div className={`w-2 h-2 rounded-full ${dueDateStatus.dotClass}`}></div>
              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
        )}
        <div className="flex justify-between items-center text-sm border-t pt-2 mt-2 border-slate-100">
            <div className="flex items-center space-x-2">
                {assignee ? (
                    <img src={assignee.avatarUrl} alt={assignee.name} className="w-6 h-6 rounded-full ring-2 ring-white" />
                ) : (
                    <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-muted ring-2 ring-white"><UserIcon /></div>
                )}
                {watchers.length > 0 && (
                    <div className="flex -space-x-1.5 ml-1">
                        {watchers.slice(0, 3).map(u => <img key={u.id} src={u.avatarUrl} className="h-4 w-4 rounded-full ring-2 ring-white" />)}
                    </div>
                )}
            </div>
            {task.columnId === 'done' && (
                <button onClick={(e) => { e.stopPropagation(); onSendCompletionEmail?.(task); }} className="bg-secondary text-white px-2 py-1 text-xs rounded hover:bg-green-600 transition-colors">
                    <SendIcon />
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

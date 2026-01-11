
import type { Task, Column, User, ColumnId, Filter, Notification, TaskHistoryEvent, Company, InboxItem } from '../types';

export const getMockData = () => {
  // Completely empty state
  const companies: Company[] = [];
  const users: User[] = [];
  const filters: Filter[] = [];
  
  // Keep empty column definitions purely for UI structure initialization
  const columns = new Map<ColumnId, Column>();
  columns.set('todo', { id: 'todo', title: 'To Do', color: 'border-blue-500' });
  columns.set('inprogress', { id: 'inprogress', title: 'In Progress', color: 'border-amber-500' });
  columns.set('done', { id: 'done', title: 'Done', color: 'border-green-500' });

  const tasks: Task[] = [];
  const notifications: Notification[] = [];
  const taskHistory: TaskHistoryEvent[] = [];

  return { users, columns, tasks, notifications, taskHistory, companies, filters, emails: [] };
};

export const getMockInboxItems = (): InboxItem[] => {
    return [];
};

export const getSimulatedFetchedEmails = (): any[] => {
    return [];
};

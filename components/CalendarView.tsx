
import React, { useState } from 'react';
import type { Task, User, Column, Id, ColumnId, Language } from '../types';
import { TaskDetailModal } from './TaskDetailModal';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';

interface CalendarViewProps {
  tasks: Task[];
  users: User[];
  columns: Map<ColumnId, Column>;
  updateTask: (task: Task) => void;
  t: (key: string) => string;
  currentUser: User | null;
  language: Language;
  deleteTask: (taskId: Id) => void;
}

const TaskCalendarCard: React.FC<{ task: Task, columnColor: string, onClick: () => void }> = ({ task, columnColor, onClick }) => (
  <div
    onClick={onClick}
    className={`px-2 py-1 mb-1 rounded-md text-white text-xs cursor-pointer hover:opacity-80 transition-opacity ${columnColor.replace('border-', 'bg-').replace('-500', '-600')}`}
    title={task.title}
  >
    <p className="font-semibold truncate">{task.title}</p>
  </div>
);

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, users, columns, t, currentUser, language, deleteTask, updateTask }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  
  const startDate = new Date(startOfMonth);
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const endDate = new Date(endOfMonth);
  endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));

  const days = [];
  let day = new Date(startDate);
  while (day <= endDate) {
    days.push(new Date(day));
    day.setDate(day.getDate() + 1);
  }

  const tasksByDate = days.reduce((acc, date) => {
    const dateString = date.toISOString().split('T')[0];
    const dayTasks = tasks.filter(task => task.dueDate && task.dueDate.split('T')[0] === dateString);
    if (dayTasks.length > 0) {
      acc[dateString] = dayTasks;
    }
    return acc;
  }, {} as Record<string, Task[]>);

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const isToday = (date: Date) => {
      const today = new Date();
      return date.getDate() === today.getDate() &&
             date.getMonth() === today.getMonth() &&
             date.getFullYear() === today.getFullYear();
  }

  const dayNames = [
    t('calendar.sun'),
    t('calendar.mon'),
    t('calendar.tue'),
    t('calendar.wed'),
    t('calendar.thu'),
    t('calendar.fri'),
    t('calendar.sat'),
  ];

  return (
    <>
      <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex items-center space-x-2">
            <button onClick={goToPreviousMonth} className="p-2 rounded-md hover:bg-slate-100"><ChevronLeftIcon /></button>
            <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-sm rounded-md border hover:bg-slate-50">{t('calendar.today')}</button>
            <button onClick={goToNextMonth} className="p-2 rounded-md hover:bg-slate-100"><ChevronRightIcon /></button>
          </div>
        </div>
        <div className="grid grid-cols-7 flex-1 border-t border-l border-slate-200">
          {dayNames.map(dayName => (
            <div key={dayName} className="p-2 text-center font-semibold text-sm text-muted border-b border-r border-slate-200 bg-slate-50">
              {dayName}
            </div>
          ))}
          {days.map(date => {
            const dateString = date.toISOString().split('T')[0];
            const dayTasks = tasksByDate[dateString] || [];
            const isCurrentMonth = date.getMonth() === currentDate.getMonth();

            return (
              <div
                key={date.toISOString()}
                className={`p-2 border-b border-r border-slate-200 flex flex-col ${isCurrentMonth ? 'bg-white' : 'bg-slate-50'}`}
              >
                <span className={`self-end text-xs font-semibold mb-1 ${isCurrentMonth ? 'text-on-surface' : 'text-slate-400'} ${isToday(date) ? 'bg-primary text-white rounded-full w-5 h-5 flex items-center justify-center' : ''}`}>
                  {date.getDate()}
                </span>
                <div className="flex-1 overflow-y-auto">
                    {dayTasks.map(task => {
                        const column = columns.get(task.columnId);
                        const columnColor = column ? column.color : 'bg-gray-400';
                        return (
                            <TaskCalendarCard 
                                key={task.id} 
                                task={task} 
                                columnColor={columnColor}
                                onClick={() => setSelectedTask(task)}
                            />
                        );
                    })}
                </div>
              </div>
            );
          })}
        </div>
      </main>
      {selectedTask && (
        <TaskDetailModal 
            task={selectedTask}
            users={users}
            columns={columns}
            onClose={() => setSelectedTask(null)}
            t={t}
            currentUser={currentUser}
            updateTask={updateTask}
            language={language}
            deleteTask={deleteTask}
        />
      )}
    </>
  );
};

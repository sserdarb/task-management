
import React, { useState } from 'react';
import type { Filter, Id, ImapSmtpSettings, View, Task, User, Company, InboxItem } from '../types';
import { DraggableInboxItem } from './InboxItem';
import { PlusIcon } from './icons/PlusIcon';
import { CogIcon } from './icons/CogIcon';
import { QuickTaskForm } from './QuickTaskForm';
import { LayoutGridIcon } from './icons/LayoutGridIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { ArchiveIcon } from './icons/ArchiveIcon';
import { MeetingsIcon } from './icons/MeetingsIcon';
import { IntegrationsIcon } from './icons/IntegrationsIcon';
import { ApifyIcon } from './icons/ApifyIcon';
import { AdminIcon } from './icons/AdminIcon';
import { ChatIcon } from './icons/ChatIcon';
import { MenuIcon } from './icons/MenuIcon';
import { XIcon } from './icons/XIcon';
import { SearchIcon } from './icons/SearchIcon';
import { FilterIcon } from './icons/FilterIcon';
import { FolderIcon } from './icons/FolderIcon';
import { InboxIcon } from './icons/InboxIcon';


interface SidebarProps {
  inboxItems: InboxItem[];
  filters: Filter[];
  users: User[];
  addFilter: (filter: Filter) => void;
  onOpenMailSettings: () => void;
  mailSettings: ImapSmtpSettings[]; // Changed from | null to []
  onAddTask: (taskData: { title: string, content: string, assigneeId: Id | null, fileName?: string }) => void;
  onUpdateTask: (task: Task) => void;
  onEnhanceTask: (title: string, description: string) => Promise<string>;
  currentView: View;
  setCurrentView: (view: View) => void;
  editingTask: Task | null;
  onSetEditingTask: (task: Task | null) => void;
  isApifyConnected: boolean;
  onApifyAnalysis: () => void;
  t: (key: string) => string;
  currentUser: User | null;
  currentCompany: Company | undefined;
  onOpenCompanySettings: () => void;
  onInboxItemContextMenu: (e: React.MouseEvent, itemId: Id, item: InboxItem) => void;
  onViewInboxItem: (item: InboxItem) => void;
  removeFilter: (id: Id) => void;
}

const NavLink: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
    badge?: number;
}> = ({ icon, label, isActive, onClick, badge }) => (
    <button
        onClick={onClick}
        className={`flex items-center w-full space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors relative ${
            isActive
                ? 'bg-primary text-white'
                : 'text-slate-700 hover:bg-slate-100'
        }`}
    >
        {icon}
        <span className="flex-1 text-left">{label}</span>
        {badge && badge > 0 && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white text-primary' : 'bg-primary text-white'}`}>
                {badge}
            </span>
        )}
    </button>
);


export const Sidebar: React.FC<SidebarProps> = ({ inboxItems, filters, users, addFilter, onOpenMailSettings, mailSettings, onAddTask, onUpdateTask, onEnhanceTask, currentView, setCurrentView, editingTask, onSetEditingTask, isApifyConnected, onApifyAnalysis, t, currentUser, currentCompany, onOpenCompanySettings, onInboxItemContextMenu, onViewInboxItem, removeFilter }) => {
    const [showFilterForm, setShowFilterForm] = useState(false);
    const [filterType, setFilterType] = useState<'sender' | 'keyword'>('keyword');
    const [filterValue, setFilterValue] = useState('');
    const [isAnalyzingApify, setIsAnalyzingApify] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [inboxSearchQuery, setInboxSearchQuery] = useState('');
    const [inboxFilterType, setInboxFilterType] = useState<'all' | 'sender'>('all');

    const handleAddFilter = (e: React.FormEvent) => {
        e.preventDefault();
        if(!filterValue.trim()) return;
        const newFilter: Filter = {
            id: `filter-${Date.now()}`,
            type: filterType,
            value: filterValue,
        };
        addFilter(newFilter);
        setFilterValue('');
        setShowFilterForm(false);
    }

    const handleApifyClick = async () => {
        setIsAnalyzingApify(true);
        await onApifyAnalysis();
        setIsAnalyzingApify(false);
    }
    
    const handleNavItemClick = (view: View) => {
        setCurrentView(view);
        setIsOpen(false); // Close menu on mobile when item clicked
    }

    // Inbox widget filter (Sidebar mini-inbox)
    const filteredInboxItems = inboxItems.filter(item => {
        // Only show items that are NOT filed into specific folders in the quick widget, or all?
        // Let's show unread or recent for the widget.
        if (item.source === 'email' && item.folder === 'trash') return false;

        if (!inboxSearchQuery) return true;
        const query = inboxSearchQuery.toLowerCase();
        
        if (inboxFilterType === 'sender') {
            return item.sender.toLowerCase().includes(query);
        }

        return (
            item.title.toLowerCase().includes(query) || 
            item.sender.toLowerCase().includes(query) ||
            item.content.toLowerCase().includes(query)
        );
    });
    
    const unreadEmailCount = inboxItems.filter(i => i.source === 'email' && !i.read && i.folder !== 'trash').length;

  return (
    <aside className="shrink-0 w-full md:w-80 bg-surface border-b md:border-b-0 md:border-r border-slate-200 flex flex-col h-auto md:h-full shadow-lg z-20 transition-all duration-300">
      {/* Mobile Header Toggle */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-slate-200">
            <div className="flex items-center space-x-2">
                 {currentCompany?.logoUrl ? (
                    <img src={currentCompany.logoUrl} alt={currentCompany.name} className="h-8 object-contain" />
                ) : (
                     <h1 className="text-xl font-bold text-primary">FlowTask</h1>
                )}
            </div>
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-600 hover:text-primary">
                {isOpen ? <XIcon /> : <MenuIcon />}
            </button>
      </div>

      <div className={`${isOpen ? 'block max-h-[70vh] overflow-y-auto' : 'hidden'} md:max-h-none md:flex md:flex-col flex-1 md:overflow-hidden`}>
        {/* Logo - Desktop Only */}
        <div className="hidden md:flex p-4 border-b border-slate-200 items-center justify-center">
            {currentCompany?.logoUrl ? (
                <img src={currentCompany.logoUrl} alt={currentCompany.name} className="max-h-12 object-contain" />
            ) : (
                <div>
                     <h1 className="text-2xl font-bold text-primary">FlowTask</h1>
                     <p className="text-sm text-muted">{t('sidebar.tagline')}</p>
                </div>
            )}
        </div>

        <nav className="p-4 space-y-2 border-b border-slate-200">
            <NavLink 
                icon={<LayoutGridIcon />}
                label={t('sidebar.kanban')}
                isActive={currentView === 'kanban'}
                onClick={() => handleNavItemClick('kanban')}
            />
            <NavLink 
                icon={<InboxIcon />}
                label={t('sidebar.email')}
                isActive={currentView === 'email'}
                onClick={() => handleNavItemClick('email')}
                badge={unreadEmailCount}
            />
             <NavLink 
                icon={<CalendarIcon />}
                label={t('sidebar.calendar')}
                isActive={currentView === 'calendar'}
                onClick={() => handleNavItemClick('calendar')}
            />
            <NavLink 
                icon={<MeetingsIcon />}
                label={t('sidebar.meetings')}
                isActive={currentView === 'meetings'}
                onClick={() => handleNavItemClick('meetings')}
            />
             <NavLink 
                icon={<ChatIcon />}
                label={t('sidebar.chat')}
                isActive={currentView === 'chat'}
                onClick={() => handleNavItemClick('chat')}
            />
            <NavLink 
                icon={<FolderIcon />}
                label={t('sidebar.files')}
                isActive={currentView === 'files'}
                onClick={() => handleNavItemClick('files')}
            />
            <NavLink 
                icon={<ArchiveIcon />}
                label={t('sidebar.archivedTasks')}
                isActive={currentView === 'archived'}
                onClick={() => handleNavItemClick('archived')}
            />
             <NavLink 
                icon={<IntegrationsIcon />}
                label={t('sidebar.integrations')}
                isActive={currentView === 'integrations'}
                onClick={() => handleNavItemClick('integrations')}
            />
            {currentUser?.role === 'master_admin' && (
                <NavLink 
                    icon={<AdminIcon />}
                    label={t('sidebar.adminPanel')}
                    isActive={currentView === 'admin'}
                    onClick={() => handleNavItemClick('admin')}
                />
            )}
        </nav>

        {/* Company Settings for Owner */}
        {currentUser?.role === 'owner' && (
            <div className="p-4 border-b border-slate-200">
                 <button 
                    onClick={onOpenCompanySettings}
                    className="w-full flex items-center justify-center space-x-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-200 transition-colors"
                  >
                    <CogIcon />
                    <span>{t('sidebar.companySettings')}</span>
                  </button>
            </div>
        )}

        {isApifyConnected && (
            <div className="p-4 border-b border-slate-200">
                <button 
                    onClick={handleApifyClick}
                    disabled={isAnalyzingApify}
                    className="w-full flex items-center justify-center space-x-2 bg-slate-800 text-white px-4 py-2 rounded-md hover:bg-slate-700 transition-colors disabled:opacity-70"
                >
                    {isAnalyzingApify ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                        <ApifyIcon />
                    )}
                    <span>{isAnalyzingApify ? 'Analyzing...' : t('sidebar.apifyAnalysis')}</span>
                </button>
            </div>
        )}

        <div className="p-4 border-b border-slate-200 hidden">
          <h2 className="font-semibold mb-2">{t('sidebar.mailSettingsTitle')}</h2>
          <button 
            onClick={onOpenMailSettings}
            className="w-full flex items-center justify-center space-x-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-50 transition-colors"
          >
            <CogIcon />
            <span>{t('sidebar.editSettings') || t('sidebar.defineMailbox')}</span>
          </button>
          {mailSettings && mailSettings.length > 0 && (
              <p className="text-xs text-green-600 mt-2 text-center">{t('sidebar.mailboxConnected').replace('{count}', mailSettings.length.toString())}</p>
          )}
        </div>
        
        {/* Quick Incoming Items Widget (Unified Inbox) */}
        <div className="flex-1 p-4 overflow-hidden flex flex-col">
          <div className="flex justify-between items-center mb-3">
              <h2 className="font-semibold">{t('sidebar.newJobsFromMail')}</h2>
              <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{filteredInboxItems.length}</span>
          </div>
          
          {/* Inbox Search Bar with Filter Toggle */}
          <div className="flex items-center mb-3 space-x-2">
            <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <SearchIcon width={14} height={14} />
                </div>
                <input 
                    type="text" 
                    placeholder={inboxFilterType === 'sender' ? t('inbox.searchSenderPlaceholder') : t('inbox.searchPlaceholder')}
                    value={inboxSearchQuery}
                    onChange={(e) => setInboxSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-300 rounded-md focus:ring-1 focus:ring-primary focus:border-primary bg-slate-50 focus:bg-white transition-colors"
                />
                {inboxSearchQuery && (
                    <button 
                        onClick={() => setInboxSearchQuery('')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                        <XIcon width={14} height={14} />
                    </button>
                )}
            </div>
            <button 
                onClick={() => setInboxFilterType(prev => prev === 'all' ? 'sender' : 'all')}
                className={`p-1.5 rounded-md border transition-colors ${
                    inboxFilterType === 'sender' 
                    ? 'bg-primary text-white border-primary' 
                    : 'bg-white text-slate-500 border-slate-300 hover:bg-slate-50'
                }`}
                title={inboxFilterType === 'sender' ? t('inbox.filterSenderActive') : t('inbox.filterAll')}
            >
                <FilterIcon width={16} height={16} />
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar">
              {filteredInboxItems.length === 0 ? (
                  <div className="text-center text-muted text-sm py-4">
                      {inboxSearchQuery ? t('inbox.noResults') : t('inbox.empty')}
                  </div>
              ) : (
                  filteredInboxItems.map(item => (
                    <DraggableInboxItem 
                        key={item.id} 
                        item={item} 
                        onContextMenu={onInboxItemContextMenu}
                        onClick={() => onViewInboxItem(item)}
                    />
                  ))
              )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-200">
            <QuickTaskForm 
              users={users}
              currentUser={currentUser}
              onAddTask={onAddTask} 
              onUpdateTask={onUpdateTask}
              onEnhanceTask={onEnhanceTask}
              editingTask={editingTask}
              onSetEditingTask={onSetEditingTask}
              t={t}
            />
        </div>
      </div>
    </aside>
  );
};

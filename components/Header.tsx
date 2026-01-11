

import React, { useState, useRef, useEffect } from 'react';
import type { Notification, Id, User, View, Language } from '../types';
import { NotificationBell } from './NotificationBell';
import { RefreshIcon } from './icons/RefreshIcon';

interface HeaderProps {
    user: User;
    onLogout: () => void;
    notifications: Notification[];
    onMarkAsRead: (id: Id) => void;
    onMarkAllAsRead: () => void;
    currentView: View;
    t: (key: string) => string;
    language: Language;
    setLanguage: (lang: Language) => void;
    onRefresh: () => void;
    isRefreshing: boolean;
    autoRefreshEnabled: boolean;
    onToggleAutoRefresh: () => void;
}

const LanguageSwitcher: React.FC<{
    language: Language,
    setLanguage: (lang: Language) => void
}> = ({ language, setLanguage }) => {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const languages: { code: Language, name: string }[] = [
        { code: 'tr', name: 'Türkçe' },
        { code: 'en', name: 'English' },
        { code: 'de', name: 'Deutsch' },
        { code: 'sv', name: 'Svenska' },
    ];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [ref]);

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setIsOpen(p => !p)}
                className="flex items-center space-x-1 text-sm font-medium text-muted hover:text-on-surface transition-colors"
            >
                <span>{language.toUpperCase()}</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            {isOpen && (
                <div className="absolute top-full right-0 mt-2 w-32 bg-surface rounded-md shadow-lg border z-10 py-1">
                    {languages.map(lang => (
                        <button
                            key={lang.code}
                            onClick={() => {
                                setLanguage(lang.code);
                                setIsOpen(false);
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-slate-50 transition-colors"
                        >
                            {lang.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export const Header: React.FC<HeaderProps> = ({ user, onLogout, notifications, onMarkAsRead, onMarkAllAsRead, currentView, t, language, setLanguage, onRefresh, isRefreshing, autoRefreshEnabled, onToggleAutoRefresh }) => {
    
    const viewTitles: Record<View, { title: string, subtitle: string }> = {
        kanban: { title: t('header.kanbanTitle'), subtitle: t('header.kanbanSubtitle') },
        calendar: { title: t('header.calendarTitle'), subtitle: t('header.calendarSubtitle') },
        archived: { title: t('header.archivedTitle'), subtitle: t('header.archivedSubtitle') },
        meetings: { title: t('header.meetingsTitle'), subtitle: t('header.meetingsSubtitle') },
        integrations: { title: t('header.integrationsTitle'), subtitle: t('header.integrationsSubtitle') },
        admin: { title: t('admin.title'), subtitle: 'System Management' },
        chat: { title: t('header.chatTitle'), subtitle: t('header.chatSubtitle') },
        files: { title: t('files.title'), subtitle: t('files.subtitle') },
        email: { title: t('header.emailTitle'), subtitle: t('header.emailSubtitle') },
    };
    
    const { title, subtitle } = viewTitles[currentView];
    
    return (
        <header className="flex-shrink-0 bg-surface border-b border-slate-200 px-4 py-3 flex items-center justify-between">
            <div className="flex-1 min-w-0 mr-4">
                <h1 className="text-lg md:text-xl font-semibold text-on-surface truncate">{title}</h1>
                <p className="text-sm text-muted hidden md:block truncate">{subtitle}</p>
            </div>
            <div className="flex items-center space-x-2 md:space-x-4">
                
                {/* Auto Refresh Toggle */}
                <div className="flex items-center space-x-2">
                    <span className="text-xs font-medium text-slate-500 hidden lg:inline">{t('header.autoRefresh')}</span>
                    <button 
                        onClick={onToggleAutoRefresh}
                        className={`w-8 h-4 md:w-10 md:h-5 flex items-center rounded-full p-0.5 md:p-1 transition-colors duration-300 ${autoRefreshEnabled ? 'bg-primary' : 'bg-slate-300'}`}
                        aria-label="Toggle Auto Refresh"
                    >
                        <div className={`bg-white w-3 h-3 md:w-3 md:h-3 rounded-full shadow-md transform transition-transform duration-300 ${autoRefreshEnabled ? 'translate-x-4 md:translate-x-5' : 'translate-x-0'}`}></div>
                    </button>
                </div>

                <button 
                    onClick={onRefresh} 
                    disabled={isRefreshing}
                    className="p-1.5 md:p-2 text-muted hover:text-primary rounded-full hover:bg-slate-100 transition-colors disabled:opacity-50"
                    title={t('header.refresh')}
                >
                    <div className={isRefreshing ? 'animate-spin' : ''}>
                        <RefreshIcon />
                    </div>
                </button>
                <LanguageSwitcher language={language} setLanguage={setLanguage} />
                <NotificationBell 
                    notifications={notifications}
                    onMarkAsRead={onMarkAsRead}
                    onMarkAllAsRead={onMarkAllAsRead}
                    t={t}
                />
                <div className="flex items-center space-x-3 pl-2 border-l border-slate-200">
                    <img 
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-8 h-8 md:w-10 md:h-10 rounded-full"
                    />
                    <div className="text-right hidden lg:block">
                        <p className="font-semibold text-sm flex items-center">
                           {user.name}
                           {user.role === 'owner' && <span className="ml-2 text-xs font-medium bg-secondary text-white px-2 py-0.5 rounded-full">{t('header.owner')}</span>}
                           {user.role === 'master_admin' && <span className="ml-2 text-xs font-medium bg-purple-600 text-white px-2 py-0.5 rounded-full">ADMIN</span>}
                        </p>
                    </div>
                     <button
                        onClick={onLogout}
                        className="hidden sm:block bg-slate-100 text-slate-700 px-3 py-1.5 md:py-2 rounded-md hover:bg-slate-200 transition-colors text-xs md:text-sm"
                    >
                        {t('header.logout')}
                    </button>
                </div>
            </div>
        </header>
    );
};

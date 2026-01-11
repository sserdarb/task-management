import React from 'react';
import type { Notification, Id } from '../types';

interface NotificationPanelProps {
    notifications: Notification[];
    onMarkAsRead: (id: Id) => void;
    onMarkAllAsRead: () => void;
    onClose: () => void;
    t: (key: string) => string;
}

const timeSince = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    return Math.floor(seconds) + "s ago";
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({ notifications, onMarkAsRead, onMarkAllAsRead, onClose, t }) => {
    return (
        <div className="absolute top-full right-0 mt-2 w-80 bg-surface rounded-lg shadow-2xl border border-slate-200 z-50">
            <div className="p-3 border-b border-slate-200 flex justify-between items-center">
                <h3 className="font-semibold text-on-surface">{t('notifications.title')}</h3>
                <button onClick={onMarkAllAsRead} className="text-sm text-primary hover:underline">{t('notifications.markAllRead')}</button>
            </div>
            <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                    <p className="text-center text-muted p-6">{t('notifications.noNotifications')}</p>
                ) : (
                    notifications.map(notification => (
                        <div 
                            key={notification.id}
                            className={`p-3 border-b border-slate-100 flex items-start space-x-3 transition-colors ${!notification.read ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                            onClick={() => onMarkAsRead(notification.id)}
                            role="button"
                            tabIndex={0}
                        >
                            <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!notification.read ? 'bg-primary' : 'bg-transparent'}`}></div>
                            <div>
                                <p className="text-sm text-on-surface">{notification.message}</p>
                                <p className="text-xs text-muted mt-1">{timeSince(notification.timestamp)}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

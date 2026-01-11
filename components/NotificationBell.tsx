import React, { useState, useRef, useEffect } from 'react';
import type { Notification, Id } from '../types';
import { BellIcon } from './icons/BellIcon';
import { NotificationPanel } from './NotificationPanel';

interface NotificationBellProps {
    notifications: Notification[];
    onMarkAsRead: (id: Id) => void;
    onMarkAllAsRead: () => void;
    t: (key: string) => string;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ notifications, onMarkAsRead, onMarkAllAsRead, t }) => {
    const [isOpen, setIsOpen] = useState(false);
    const unreadCount = notifications.filter(n => !n.read).length;
    const ref = useRef<HTMLDivElement>(null);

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
                onClick={() => setIsOpen(prev => !prev)}
                className="relative text-muted hover:text-on-surface transition-colors p-2 rounded-full hover:bg-slate-100"
                aria-label={t('notifications.ariaLabel').replace('{count}', unreadCount.toString())}
            >
                <BellIcon />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 block h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center ring-2 ring-white">
                        {unreadCount}
                    </span>
                )}
            </button>
            {isOpen && (
                <NotificationPanel
                    notifications={notifications}
                    onMarkAsRead={onMarkAsRead}
                    onMarkAllAsRead={onMarkAllAsRead}
                    onClose={() => setIsOpen(false)}
                    t={t}
                />
            )}
        </div>
    );
};


import React, { useEffect, useRef } from 'react';

interface ContextMenuProps {
    x: number;
    y: number;
    onClose: () => void;
    children: React.ReactNode;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, onClose, children }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        const handleScroll = () => {
             onClose();
        }

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('scroll', handleScroll, true);
        
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', handleScroll, true);
        };
    }, [onClose]);

    // Ensure menu stays within viewport
    const style: React.CSSProperties = {
        top: y,
        left: x,
    };
    
    // Simple logic to adjust if it goes off screen bottom/right can be added here
    // For now, standard absolute positioning is usually sufficient for desktop context menus
    // unless close to edge.

    return (
        <div 
            ref={menuRef}
            style={style}
            className="fixed z-50 min-w-[180px] bg-white rounded-md shadow-xl border border-slate-200 py-1 flex flex-col animate-in fade-in duration-100"
            onContextMenu={(e) => e.preventDefault()}
        >
            {children}
        </div>
    );
};

export const ContextMenuItem: React.FC<{ 
    label: string; 
    icon?: React.ReactNode; 
    onClick: () => void;
    disabled?: boolean;
    danger?: boolean; 
}> = ({ label, icon, onClick, disabled, danger }) => (
    <button
        onClick={(e) => {
            e.stopPropagation();
            if(!disabled) onClick();
        }}
        disabled={disabled}
        className={`w-full text-left px-4 py-2 text-sm flex items-center space-x-2 transition-colors 
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-50 cursor-pointer'} 
            ${danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-700'}
        `}
    >
        {icon && <span className="w-4 h-4">{icon}</span>}
        <span>{label}</span>
    </button>
);

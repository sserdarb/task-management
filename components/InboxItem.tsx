
import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { InboxItem, Id } from '../types';
import { MailIcon } from './icons/MailIcon';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { MessengerIcon } from './icons/MessengerIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';

interface InboxItemProps {
  item: InboxItem;
  isOverlay?: boolean;
  onContextMenu?: (e: React.MouseEvent, itemId: Id, item: InboxItem) => void;
  onClick?: () => void;
}

export const DraggableInboxItem: React.FC<InboxItemProps> = ({ item, isOverlay, onContextMenu, onClick }) => {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: item.id,
    data: {
      type: 'InboxItem',
      item,
    },
  });

  const overlayClasses = isOverlay ? 'shadow-2xl scale-105' : 'shadow-md';

  const getIcon = () => {
      switch (item.source) {
          case 'whatsapp': return <WhatsAppIcon />;
          case 'messenger': return <MessengerIcon />;
          default: return <MailIcon />;
      }
  }

  const getBorderColor = () => {
      switch (item.source) {
          case 'whatsapp': return 'border-green-200 hover:border-green-500';
          case 'messenger': return 'border-blue-200 hover:border-blue-500';
          default: return 'border-slate-200 hover:border-primary';
      }
  }

  const handleContextMenu = (e: React.MouseEvent) => {
      // Prevent default browser context menu
      e.preventDefault();
      // Stop propagation to prevent dnd-kit from interfering
      e.stopPropagation(); 
      
      if (onContextMenu) {
          onContextMenu(e, item.id, item);
      }
  };

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onContextMenu={handleContextMenu}
      onClick={onClick}
      className={`p-3 bg-white border rounded-lg transition-colors cursor-pointer ${getBorderColor()} ${overlayClasses}`}
    >
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center space-x-2 overflow-hidden">
            <div className="flex-shrink-0">{getIcon()}</div>
            <p className="font-semibold text-sm text-on-surface truncate">{item.title || item.sender}</p>
        </div>
        {item.attachments && item.attachments.length > 0 && (
            <div className="text-muted flex-shrink-0" title={`${item.attachments.length} attachments`}>
                <PaperclipIcon width={14} height={14} />
            </div>
        )}
      </div>
      <p className="text-xs text-muted truncate">{item.sender}</p>
      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.content}</p>
    </div>
  );
};


import React from 'react';
import { useDraggable } from '@dnd-kit/core';

import type { Email } from '../types';

interface EmailJobProps {
  email: Email;
  isOverlay?: boolean;
}

export const EmailJob: React.FC<EmailJobProps> = ({ email, isOverlay }) => {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: email.id,
    data: {
      type: 'Email',
      email,
    },
  });

  const overlayClasses = isOverlay ? 'shadow-2xl scale-105' : 'shadow-md';

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`p-3 bg-white border border-slate-200 rounded-lg hover:border-primary transition-colors cursor-grab ${overlayClasses}`}
    >
      <p className="font-semibold text-sm text-on-surface truncate">{email.subject}</p>
      <p className="text-xs text-muted">From: {email.sender}</p>
    </div>
  );
};

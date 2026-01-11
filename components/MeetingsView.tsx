
import React from 'react';
import type { Meeting } from '../types';
import { CalendarIcon } from './icons/CalendarIcon';
import { MailIcon } from './icons/MailIcon';
import { MicrosoftTeamsIcon } from './icons/MicrosoftTeamsIcon';
import { GoogleCalendarIcon } from './icons/GoogleCalendarIcon';

interface MeetingsViewProps {
  meetings: Meeting[];
  t: (key: string) => string;
}

export const MeetingsView: React.FC<MeetingsViewProps> = ({ meetings, t }) => {
  const getIcon = (platform: string) => {
      switch(platform) {
          case 'teams': return <MicrosoftTeamsIcon />;
          case 'google': return <GoogleCalendarIcon />;
          default: return <MailIcon />;
      }
  }

  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto bg-slate-50">
      <div className="max-w-4xl mx-auto">
        {meetings.length === 0 ? (
          <div className="text-center py-16">
            <h2 className="text-xl font-semibold text-muted">{t('meetings.noMeetingsTitle')}</h2>
            <p className="text-muted mt-2">{t('meetings.noMeetingsSubtitle')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {meetings.map(meeting => (
              <div key={meeting.id} className="bg-surface p-4 rounded-lg shadow-sm border border-slate-200 flex justify-between items-center">
                <div>
                    <div className="flex items-center space-x-2 mb-1">
                        <div className="w-5 h-5 flex items-center justify-center">
                            {getIcon(meeting.platform)}
                        </div>
                        <h3 className="font-bold text-lg text-primary">{meeting.title}</h3>
                    </div>
                    <div className="flex items-center space-x-6 text-sm text-on-surface mt-2">
                        <div className="flex items-center space-x-2">
                            <CalendarIcon />
                            <span>{meeting.date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <span className="text-muted">{t('meetings.from')}:</span>
                            <span>{meeting.sender}</span>
                        </div>
                    </div>
                </div>
                {meeting.link && (
                    <a 
                        href={meeting.link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-primary text-white px-4 py-2 rounded-md hover:bg-indigo-700 text-sm font-medium"
                    >
                        {t('meetings.join')}
                    </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};



import { geminiIstemcisi } from '../services/gemini';
import React, { useState } from 'react';
import type { InboxItem, Id, Language } from '../types';
import { XIcon } from './icons/XIcon';
import { MailIcon } from './icons/MailIcon';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { MessengerIcon } from './icons/MessengerIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { TrashIcon } from './icons/TrashIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { TranslateIcon } from './icons/TranslateIcon';
import { GoogleGenAI } from "@google/genai";

interface InboxItemDetailModalProps {
  item: InboxItem;
  onClose: () => void;
  onConvertToTask: () => void;
  onDelete: () => void;
  t: (key: string) => string;
  language: Language;
}

export const InboxItemDetailModal: React.FC<InboxItemDetailModalProps> = ({ item, onClose, onConvertToTask, onDelete, t, language }) => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [translatedData, setTranslatedData] = useState<{title: string, content: string} | null>(null);

  const getIcon = () => {
      switch (item.source) {
          case 'whatsapp': return <WhatsAppIcon />;
          case 'messenger': return <MessengerIcon />;
          default: return <MailIcon />;
      }
  };

  const getSourceName = () => {
    switch (item.source) {
        case 'whatsapp': return 'WhatsApp';
        case 'messenger': return 'Messenger';
        default: return 'Email';
    }
  };

  const handleTranslate = async () => {
      if (showTranslation) {
          setShowTranslation(false);
          return;
      }

      if (translatedData) {
          setShowTranslation(true);
          return;
      }

      setIsTranslating(true);
      try {
          const ai = geminiIstemcisi();
          const prompt = `Translate the following message title and content to ${language === 'tr' ? 'Turkish' : language === 'de' ? 'German' : language === 'sv' ? 'Swedish' : 'English'}. Return only JSON with keys "title" and "content".
          
          Title: ${item.title}
          Content: ${item.content}
          `;

          const response = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: prompt,
              config: { responseMimeType: "application/json" }
          });
          
          if (response.text) {
              const data = JSON.parse(response.text);
              setTranslatedData(data);
              setShowTranslation(true);
          } else {
             throw new Error("No response text");
          }
      } catch (error) {
          console.error("Translation failed", error);
          alert(t('common.translationError'));
      } finally {
          setIsTranslating(false);
      }
  };

  const handleDownload = (att: any) => {
      if (att.url && att.url !== '#') {
          window.open(att.url, '_blank');
      } else {
          // Simulate download for demo
          const link = document.createElement('a');
          link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(`Mock content for ${att.name}`);
          link.download = att.name;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      }
  };

  const displayTitle = showTranslation && translatedData ? translatedData.title : item.title;
  const displayContent = showTranslation && translatedData ? translatedData.content : item.content;

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={onClose}
        aria-modal="true"
        role="dialog"
    >
      <div 
        className="bg-surface rounded-lg shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-lg">
          <div className="flex items-center space-x-3 flex-1 overflow-hidden">
             <div className="p-2 bg-white rounded-full border border-slate-200 flex-shrink-0">
                {getIcon()}
             </div>
             <div className="min-w-0">
                 <h2 className="text-lg font-semibold text-on-surface leading-tight truncate">{displayTitle}</h2>
                 <p className="text-xs text-muted">{t('inbox.source')}: {getSourceName()}</p>
             </div>
          </div>
          <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
              <button
                onClick={handleTranslate}
                disabled={isTranslating}
                className={`p-2 rounded-full transition-colors ${showTranslation ? 'bg-indigo-100 text-indigo-700' : 'bg-white hover:bg-slate-200 text-slate-500'}`}
                title={showTranslation ? t('common.showOriginal') : t('common.translate')}
            >
                {isTranslating ? (
                    <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    <TranslateIcon />
                )}
            </button>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 text-muted transition-colors">
                <XIcon />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
            <div className="flex justify-between items-start mb-6 pb-4 border-b border-slate-100">
                <div>
                    <span className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('inbox.from')}</span>
                    <span className="text-base text-on-surface font-medium">{item.sender}</span>
                </div>
                <div className="text-right">
                    <span className="block text-xs font-bold text-slate-500 uppercase mb-1">{t('inbox.date')}</span>
                    <span className="text-sm text-on-surface">{new Date(item.timestamp).toLocaleString()}</span>
                </div>
            </div>
            
            <div className="prose prose-sm max-w-none text-slate-800 whitespace-pre-wrap leading-relaxed mb-6">
                {displayContent}
            </div>

            {/* Attachments Section */}
            {item.attachments && item.attachments.length > 0 && (
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                    <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center">
                        <PaperclipIcon width={16} height={16} className="mr-2" />
                        {t('inbox.attachments')} ({item.attachments.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {item.attachments.map((att, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-white rounded border border-slate-200 hover:border-primary transition-colors group">
                                <div className="flex items-center space-x-3 truncate">
                                    <div className="w-8 h-8 bg-slate-100 rounded flex items-center justify-center text-xs font-bold text-slate-500 uppercase">
                                        {att.name.split('.').pop()}
                                    </div>
                                    <div className="truncate">
                                        <p className="text-sm font-medium text-slate-700 truncate">{att.name}</p>
                                        <p className="text-xs text-muted">{att.size}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleDownload(att); }}
                                    className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-50 rounded transition-colors" 
                                    title={t('common.download')}
                                >
                                    <DownloadIcon />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-lg flex justify-between items-center">
             <button 
                onClick={onDelete}
                className="flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-md transition-colors text-sm font-medium"
             >
                 <TrashIcon />
                 <span>{t('common.delete')}</span>
             </button>
             <div className="flex space-x-3">
                <button 
                    onClick={onClose} 
                    className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-50 transition-colors text-sm font-medium"
                >
                    {t('common.close')}
                </button>
                <button 
                    onClick={onConvertToTask}
                    className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm"
                >
                    <SparklesIcon />
                    <span>{t('chat.convertToTask')}</span>
                </button>
             </div>
        </div>
      </div>
    </div>
  );
};

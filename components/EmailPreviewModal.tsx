
import React, { useState } from 'react';
import { XIcon } from './icons/XIcon';
import { SendIcon } from './icons/SendIcon';

interface EmailPreviewModalProps {
    to: string;
    initialSubject: string;
    initialBody: string;
    onClose: () => void;
    onSend: (subject: string, body: string, to: string) => void;
    t: (key: string) => string;
    isRecipientEditable?: boolean;
}

export const EmailPreviewModal: React.FC<EmailPreviewModalProps> = ({ to, initialSubject, initialBody, onClose, onSend, t, isRecipientEditable = false }) => {
    const [subject, setSubject] = useState(initialSubject);
    const [body, setBody] = useState(initialBody);
    const [recipient, setRecipient] = useState(to);

    const handleSend = () => {
        onSend(subject, body, recipient);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-surface rounded-lg shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-lg">
                    <h2 className="text-lg font-semibold text-on-surface">{t('emailPreview.title')}</h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 text-muted transition-colors">
                        <XIcon />
                    </button>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">{t('emailPreview.to')}</label>
                        <input 
                            type="text" 
                            value={recipient} 
                            onChange={(e) => setRecipient(e.target.value)}
                            readOnly={!isRecipientEditable}
                            className={`w-full p-2 border border-slate-300 rounded-md text-slate-900 ${isRecipientEditable ? 'bg-white focus:ring-2 focus:ring-primary focus:border-primary' : 'bg-slate-100 cursor-not-allowed'}`}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">{t('emailPreview.subject')}</label>
                        <input 
                            type="text" 
                            value={subject} 
                            onChange={(e) => setSubject(e.target.value)}
                            className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary bg-white text-slate-900"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">{t('emailPreview.body')}</label>
                        <textarea 
                            value={body} 
                            onChange={(e) => setBody(e.target.value)}
                            rows={10}
                            className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary resize-none bg-white text-slate-900 font-sans leading-relaxed"
                        />
                    </div>
                </div>

                <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-lg flex justify-end space-x-3">
                    <button 
                        onClick={onClose} 
                        className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 bg-white hover:bg-slate-50 transition-colors"
                    >
                        {t('common.cancel')}
                    </button>
                    <button 
                        onClick={handleSend}
                        className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        <SendIcon width={16} height={16} />
                        <span>{t('emailPreview.send')}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

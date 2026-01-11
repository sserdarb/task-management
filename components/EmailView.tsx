
import React, { useState } from 'react';
import type { InboxItem, ImapSmtpSettings, Id } from '../types';
import { MailIcon } from './icons/MailIcon';
import { SendIcon } from './icons/SendIcon';
import { TrashIcon } from './icons/TrashIcon';
import { ReplyIcon } from './icons/ReplyIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { RefreshIcon } from './icons/RefreshIcon';
import { PlusIcon } from './icons/PlusIcon';
import { SearchIcon } from './icons/SearchIcon';
import { InboxIcon } from './icons/InboxIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { ForwardIcon } from './icons/ForwardIcon';
import { GoogleIcon } from './icons/GoogleIcon';
import { EmailPreviewModal } from './EmailPreviewModal';

interface EmailViewProps {
    items: InboxItem[];
    accounts: ImapSmtpSettings[];
    onConvertToTask: (item: InboxItem) => void;
    onDelete: (itemId: Id) => void;
    onRefresh: () => void;
    onOpenSettings: () => void;
    t: (key: string) => string;
    needsReconnect?: boolean;
    onReconnect?: () => void;
}

type EmailFolder = 'inbox' | 'sent' | 'trash';

export const EmailView: React.FC<EmailViewProps> = ({ items, accounts, onConvertToTask, onDelete, onRefresh, onOpenSettings, t, needsReconnect, onReconnect }) => {
    const [selectedAccountId, setSelectedAccountId] = useState<string>(accounts.length > 0 ? accounts[0].id : 'all');
    const [selectedFolder, setSelectedFolder] = useState<EmailFolder>('inbox');
    const [selectedEmailId, setSelectedEmailId] = useState<Id | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [forwardingItem, setForwardingItem] = useState<InboxItem | null>(null);

    const filteredItems = items.filter(item => {
        if (item.source !== 'email') return false;
        if (selectedAccountId !== 'all' && item.accountId && item.accountId !== selectedAccountId) return false;
        const itemFolder = item.folder || 'inbox'; 
        if (itemFolder !== selectedFolder) return false;
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                item.title.toLowerCase().includes(query) ||
                item.sender.toLowerCase().includes(query) ||
                item.content.toLowerCase().includes(query)
            );
        }
        return true;
    }).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    const selectedEmail = items.find(i => i.id === selectedEmailId);

    const handleDownload = (att: any) => {
        if (att.url && att.url !== '#') {
            window.open(att.url, '_blank');
        } else {
            const link = document.createElement('a');
            link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(`Mock content for ${att.name}`);
            link.download = att.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handleForward = (item: InboxItem) => {
        setForwardingItem(item);
    };

    const handleSendForward = (subject: string, body: string, to: string) => {
        alert(`Email forwarded to ${to}`);
        setForwardingItem(null);
    };

    const getForwardBody = (item: InboxItem) => {
        return `\n\n---------- Forwarded message ---------\nFrom: ${item.sender}\nDate: ${new Date(item.timestamp).toLocaleString()}\nSubject: ${item.title}\nTo: ${item.to || 'Me'}\n\n${item.content}`;
    };

    return (
        <div className="flex h-full bg-background overflow-hidden border-t border-slate-200 relative">
            
            {/* Reconnect Banner */}
            {needsReconnect && (
                <div className="absolute top-0 left-0 right-0 z-50 bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between shadow-sm">
                    <div className="flex items-center space-x-2 text-amber-800 text-sm font-medium">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                        <span>{t('email.reconnectMessage')}</span>
                    </div>
                    <button 
                        onClick={onReconnect}
                        className="flex items-center space-x-1 bg-white border border-amber-300 text-amber-800 px-3 py-1 rounded text-xs font-bold hover:bg-amber-100 transition-colors"
                    >
                        <GoogleIcon />
                        <span>{t('email.reconnect')}</span>
                    </button>
                </div>
            )}

            {/* 1. Sidebar */}
            <div className={`w-64 bg-slate-50 border-r border-slate-200 flex flex-col ${needsReconnect ? 'pt-10' : ''}`}>
                <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="font-bold text-slate-700">{t('email.mailboxes')}</h2>
                    <button onClick={onOpenSettings} className="p-1 hover:bg-slate-200 rounded text-slate-500" title={t('sidebar.editSettings')}>
                        <PlusIcon width={16} height={16} />
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-3 space-y-6">
                    <div>
                        <button 
                            onClick={() => setSelectedAccountId('all')}
                            className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-2 ${selectedAccountId === 'all' ? 'bg-white shadow-sm text-primary' : 'text-slate-600 hover:bg-slate-100'}`}
                        >
                            <MailIcon width={16} height={16} />
                            <span>{t('email.allAccounts')}</span>
                        </button>
                    </div>

                    {accounts.map(acc => (
                        <div key={acc.id}>
                            <button 
                                onClick={() => setSelectedAccountId(acc.id)}
                                className={`w-full text-left px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider mb-2 flex items-center justify-between ${selectedAccountId === acc.id ? 'text-primary' : 'text-slate-500'}`}
                            >
                                <span className="truncate">{acc.accountName}</span>
                                {selectedAccountId === acc.id && <div className="w-2 h-2 bg-primary rounded-full"></div>}
                            </button>
                            
                            {selectedAccountId === acc.id && (
                                <div className="space-y-1 ml-2 pl-2 border-l border-slate-200">
                                    <button 
                                        onClick={() => setSelectedFolder('inbox')}
                                        className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center space-x-2 ${selectedFolder === 'inbox' ? 'bg-indigo-50 text-primary' : 'text-slate-600 hover:bg-slate-100'}`}
                                    >
                                        <InboxIcon width={16} height={16} />
                                        <span>{t('email.inbox')}</span>
                                        <span className="ml-auto text-xs bg-slate-200 px-1.5 rounded-full">
                                            {items.filter(i => i.source === 'email' && i.accountId === acc.id && (i.folder === 'inbox' || !i.folder)).length}
                                        </span>
                                    </button>
                                    <button 
                                        onClick={() => setSelectedFolder('sent')}
                                        className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center space-x-2 ${selectedFolder === 'sent' ? 'bg-indigo-50 text-primary' : 'text-slate-600 hover:bg-slate-100'}`}
                                    >
                                        <SendIcon width={16} height={16} />
                                        <span>{t('email.sent')}</span>
                                    </button>
                                    <button 
                                        onClick={() => setSelectedFolder('trash')}
                                        className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center space-x-2 ${selectedFolder === 'trash' ? 'bg-indigo-50 text-primary' : 'text-slate-600 hover:bg-slate-100'}`}
                                    >
                                        <TrashIcon width={16} height={16} />
                                        <span>{t('email.trash')}</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* 2. Email List */}
            <div className={`w-80 border-r border-slate-200 flex flex-col bg-white ${needsReconnect ? 'pt-10' : ''}`}>
                <div className="p-3 border-b border-slate-200">
                    <div className="relative">
                        <input 
                            type="text" 
                            placeholder={t('inbox.searchPlaceholder')} 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-300 rounded-md bg-slate-50 focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
                        />
                        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                            <SearchIcon width={14} height={14} />
                        </div>
                    </div>
                    <div className="flex justify-between items-center mt-2 px-1">
                        <span className="text-xs font-semibold text-slate-500">{t(`email.${selectedFolder}`)}</span>
                        <button onClick={onRefresh} className="p-1 hover:bg-slate-100 rounded text-slate-500" title={t('header.refresh')}>
                            <RefreshIcon width={14} height={14} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {filteredItems.length === 0 ? (
                        <div className="p-8 text-center text-muted text-sm">
                            {t('inbox.empty')}
                        </div>
                    ) : (
                        filteredItems.map(item => (
                            <div 
                                key={item.id}
                                onClick={() => setSelectedEmailId(item.id)}
                                className={`p-4 border-b border-slate-100 cursor-pointer transition-colors hover:bg-slate-50 ${selectedEmailId === item.id ? 'bg-indigo-50 border-l-4 border-l-primary' : 'border-l-4 border-l-transparent'}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className={`text-sm truncate pr-2 ${!item.read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                                        {item.sender}
                                    </h4>
                                    <span className="text-[10px] text-slate-400 flex-shrink-0">
                                        {new Date(item.timestamp).toLocaleDateString([], {month: 'short', day: 'numeric'})}
                                    </span>
                                </div>
                                <p className={`text-xs truncate mb-1 ${!item.read ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>
                                    {item.title}
                                </p>
                                <p className="text-xs text-slate-400 line-clamp-2">
                                    {item.content}
                                </p>
                                {item.attachments && item.attachments.length > 0 && (
                                    <div className="mt-2 flex items-center space-x-1">
                                        <PaperclipIcon width={12} height={12} className="text-slate-400" />
                                        <span className="text-[10px] text-slate-500">{item.attachments.length}</span>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* 3. Reading Pane */}
            <div className={`flex-1 flex flex-col bg-white min-w-0 ${needsReconnect ? 'pt-10' : ''}`}>
                {selectedEmail ? (
                    <>
                        <div className="h-14 border-b border-slate-200 flex items-center justify-between px-6 bg-white">
                            <div className="flex space-x-2">
                                <button className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors" title={t('common.delete')} onClick={() => onDelete(selectedEmail.id)}>
                                    <TrashIcon width={18} height={18} />
                                </button>
                                <button className="p-2 text-slate-600 hover:text-primary hover:bg-indigo-50 rounded transition-colors" title={t('email.reply')}>
                                    <ReplyIcon width={18} height={18} />
                                </button>
                                <button 
                                    className="p-2 text-slate-600 hover:text-primary hover:bg-indigo-50 rounded transition-colors" 
                                    title={t('email.forward')} 
                                    onClick={() => handleForward(selectedEmail)}
                                >
                                    <ForwardIcon width={18} height={18} />
                                </button>
                            </div>
                            <button 
                                onClick={() => onConvertToTask(selectedEmail)}
                                className="flex items-center space-x-2 bg-indigo-50 text-primary px-3 py-1.5 rounded-md hover:bg-indigo-100 transition-colors text-sm font-medium"
                            >
                                <SparklesIcon width={16} height={16} />
                                <span>{t('chat.convertToTask')}</span>
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8">
                            <h1 className="text-2xl font-bold text-slate-900 mb-6">{selectedEmail.title}</h1>
                            
                            <div className="flex items-center space-x-4 mb-8 pb-6 border-b border-slate-100">
                                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-lg">
                                    {selectedEmail.sender.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-baseline">
                                        <h3 className="font-semibold text-slate-900">{selectedEmail.sender}</h3>
                                        <span className="text-xs text-slate-500">{new Date(selectedEmail.timestamp).toLocaleString()}</span>
                                    </div>
                                    <p className="text-sm text-slate-500">To: {selectedEmail.to || 'Me'}</p>
                                </div>
                            </div>

                            <div className="prose max-w-none text-slate-800">
                                <p className="whitespace-pre-wrap leading-relaxed">{selectedEmail.content}</p>
                            </div>

                            {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                                <div className="mt-8 pt-6 border-t border-slate-100">
                                    <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center">
                                        <PaperclipIcon width={16} height={16} className="mr-2" />
                                        {t('inbox.attachments')} ({selectedEmail.attachments.length})
                                    </h4>
                                    <div className="flex flex-wrap gap-3">
                                        {selectedEmail.attachments.map((att, i) => (
                                            <button 
                                                key={i} 
                                                onClick={() => handleDownload(att)}
                                                className="flex items-center space-x-2 p-2 border border-slate-200 rounded-md bg-slate-50 hover:bg-white hover:shadow-sm transition-all cursor-pointer group text-left"
                                                title={t('common.download')}
                                            >
                                                <div className="w-8 h-8 bg-slate-200 rounded flex items-center justify-center text-[10px] font-bold uppercase text-slate-600">
                                                    {att.name.split('.').pop()}
                                                </div>
                                                <div className="text-xs">
                                                    <p className="font-medium text-slate-700 group-hover:text-primary transition-colors">{att.name}</p>
                                                    <p className="text-slate-400">{att.size}</p>
                                                </div>
                                                <div className="ml-2 text-slate-400 group-hover:text-primary opacity-50 group-hover:opacity-100 transition-all">
                                                    <DownloadIcon width={14} height={14} />
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
                        <div className="p-6 bg-slate-100 rounded-full mb-4">
                            <MailIcon width={48} height={48} />
                        </div>
                        <p className="text-lg font-medium">{t('email.selectToRead')}</p>
                    </div>
                )}
            </div>
            
            {forwardingItem && (
                <EmailPreviewModal
                    to=""
                    initialSubject={`Fwd: ${forwardingItem.title}`}
                    initialBody={getForwardBody(forwardingItem)}
                    onClose={() => setForwardingItem(null)}
                    onSend={handleSendForward}
                    t={t}
                    isRecipientEditable={true}
                />
            )}
        </div>
    );
};

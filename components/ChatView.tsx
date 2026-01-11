
import React, { useState, useEffect, useRef } from 'react';
import type { ChatMessage, User, Id } from '../types';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { SendIcon } from './icons/SendIcon';
import { PlusIcon } from './icons/PlusIcon';
import { PaperclipIcon } from './icons/PaperclipIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface ChatViewProps {
    currentUser: User;
    companyId: Id;
    t: (key: string) => string;
    onConvertToTask: (content: string) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({ currentUser, companyId, t, onConvertToTask }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [attachment, setAttachment] = useState<File | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!companyId || currentUser.id === 'demo-user') {
            // Load from localStorage for persistence in Demo mode
            const savedMessages = localStorage.getItem('flowtask_demo_chat');
            if (savedMessages) {
                // Restore dates
                const parsed = JSON.parse(savedMessages).map((m: any) => ({
                    ...m,
                    timestamp: new Date(m.timestamp)
                }));
                setMessages(parsed);
            } else {
                // Initial mock data
                setMessages([
                    { id: '1', userId: 'user-2', userName: 'Ayşe', userAvatar: 'https://i.pravatar.cc/150?u=user-2', content: 'Hi everyone! How is the project going?', timestamp: new Date(Date.now() - 10000000), companyId },
                    { id: '2', userId: 'user-3', userName: 'Mehmet', userAvatar: 'https://i.pravatar.cc/150?u=user-3', content: 'Going well, just finished the API integration.', timestamp: new Date(Date.now() - 5000000), companyId },
                ]);
            }
            return;
        }

        const q = query(
            collection(db, 'messages'),
            where('companyId', '==', companyId),
            orderBy('timestamp', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs: ChatMessage[] = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    timestamp: data.timestamp ? data.timestamp.toDate() : new Date(),
                } as ChatMessage;
            });
            setMessages(msgs);
        });

        return () => unsubscribe();
    }, [companyId, currentUser.id]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Save to localStorage whenever messages change (for Demo User only)
    useEffect(() => {
        if (currentUser.id === 'demo-user') {
            localStorage.setItem('flowtask_demo_chat', JSON.stringify(messages));
        }
    }, [messages, currentUser.id]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!newMessage.trim() && !attachment)) return;

        const messageData: Partial<ChatMessage> = {
            userId: currentUser.id,
            userName: currentUser.name,
            userAvatar: currentUser.avatarUrl,
            content: newMessage,
            companyId: companyId,
            timestamp: serverTimestamp(),
        };

        if (attachment) {
            // In a real app, upload to storage and get URL.
            // Here we just simulate it with a local object URL or placeholder
            messageData.attachmentName = attachment.name;
            messageData.attachmentUrl = URL.createObjectURL(attachment); // Temporary local URL
        }

        if (currentUser.id === 'demo-user') {
             // For demo, convert serverTimestamp to Date immediately
             const newMsg = { 
                 ...messageData, 
                 id: `mock-${Date.now()}`, 
                 timestamp: new Date() 
             } as ChatMessage;
             setMessages(prev => [...prev, newMsg]);
        } else {
             await addDoc(collection(db, 'messages'), messageData);
        }

        setNewMessage('');
        setAttachment(null);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setAttachment(e.target.files[0]);
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-50">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => {
                    const isOwn = msg.userId === currentUser.id;
                    return (
                        <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                            {!isOwn && (
                                <img src={msg.userAvatar} alt={msg.userName} className="w-8 h-8 rounded-full mr-2 self-end" />
                            )}
                            <div className={`max-w-[70%] rounded-lg p-3 shadow-sm ${isOwn ? 'bg-primary text-white' : 'bg-white text-slate-800'}`}>
                                {!isOwn && <p className="text-xs font-bold mb-1 opacity-70">{msg.userName}</p>}
                                <p className="whitespace-pre-wrap">{msg.content}</p>
                                
                                {msg.attachmentUrl && (
                                    <div className="mt-2 p-2 bg-black/10 rounded flex items-center space-x-2">
                                        <PaperclipIcon />
                                        <span className="text-sm underline truncate">{msg.attachmentName}</span>
                                    </div>
                                )}
                                
                                <div className="flex justify-between items-center mt-1">
                                    <p className="text-[10px] opacity-70">
                                        {msg.timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                    {!isOwn && (
                                        <button 
                                            onClick={() => onConvertToTask(msg.content)}
                                            className="ml-2 p-1 hover:bg-black/10 rounded" 
                                            title={t('chat.convertToTask')}
                                        >
                                            <SparklesIcon />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-200">
                {attachment && (
                    <div className="flex items-center space-x-2 mb-2 p-2 bg-slate-100 rounded text-sm text-slate-700">
                        <PaperclipIcon />
                        <span>{attachment.name}</span>
                        <button type="button" onClick={() => setAttachment(null)} className="ml-2 text-red-500 hover:underline">Remove</button>
                    </div>
                )}
                <div className="flex items-center space-x-2">
                    <label className="p-2 text-slate-400 hover:text-primary cursor-pointer">
                        <PlusIcon />
                        <input type="file" className="hidden" onChange={handleFileChange} />
                    </label>
                    <input 
                        type="text" 
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        placeholder={t('chat.placeholder')}
                        className="flex-1 p-2 border border-slate-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button 
                        type="submit" 
                        disabled={!newMessage.trim() && !attachment}
                        className="p-2 bg-primary text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <SendIcon />
                    </button>
                </div>
            </form>
        </div>
    );
};

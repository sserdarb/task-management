
import React, { useState, useEffect } from 'react';
import type { ImapSmtpSettings, User } from '../types';
import { XIcon } from './icons/XIcon';
import { MailIcon } from './icons/MailIcon';
import { TrashIcon } from './icons/TrashIcon';
import { GoogleIcon } from './icons/GoogleIcon';
import { MicrosoftIcon } from './icons/MicrosoftIcon';
import { auth } from '../services/firebase';
import { GoogleAuthProvider, OAuthProvider, signInWithPopup } from 'firebase/auth';

interface MailSettingsModalProps {
  onClose: () => void;
  onSave: (settings: ImapSmtpSettings[], syncDate?: Date) => void;
  currentSettings: ImapSmtpSettings[];
  currentUser: User;
  t: (key: string) => string;
}

export const MailSettingsModal: React.FC<MailSettingsModalProps> = ({ onClose, onSave, currentSettings, currentUser, t }) => {
  const [accounts, setAccounts] = useState<ImapSmtpSettings[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setAccounts(currentSettings || []);
  }, [currentSettings]);

  const handleDelete = (id: string) => {
      if (window.confirm(t('mailSettings.confirmDelete'))) {
          const updatedAccounts = accounts.filter(a => a.id !== id);
          setAccounts(updatedAccounts);
          onSave(updatedAccounts);
      }
  };

  // Google OAuth
  const handleGoogleConnect = async () => {
      setIsLoading(true);
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/gmail.readonly');
      provider.setCustomParameters({ prompt: 'select_account' });

      try {
          const result = await signInWithPopup(auth, provider);
          const credential = GoogleAuthProvider.credentialFromResult(result);
          const token = credential?.accessToken;
          const user = result.user;
          
          if (user && user.email) {
              if (accounts.some(a => a.username === user.email)) {
                  alert(t('mailSettings.accountExists'));
                  setIsLoading(false);
                  return;
              }

              const newAccount: ImapSmtpSettings = {
                  id: `mail-${Date.now()}`,
                  accountName: 'Gmail',
                  username: user.email,
                  imapServer: 'imap.gmail.com',
                  imapPort: 993,
                  smtpServer: 'smtp.gmail.com',
                  smtpPort: 465,
                  isGmailOauth: true,
                  accessToken: token
              };

              const updatedAccounts = [...accounts, newAccount];
              setAccounts(updatedAccounts);
              onSave(updatedAccounts, new Date());
          }
      } catch (error: any) {
          console.error("Google Auth Error", error);
          alert(`${t('integrations.errorAccount')}: ${error.message}`);
      } finally {
          setIsLoading(false);
      }
  };

  // Microsoft OAuth
  const handleMicrosoftConnect = async () => {
      setIsLoading(true);
      const provider = new OAuthProvider('microsoft.com');
      provider.addScope('mail.read');
      provider.setCustomParameters({ prompt: 'select_account' });

      try {
          const result = await signInWithPopup(auth, provider);
          const credential = OAuthProvider.credentialFromResult(result);
          const token = credential?.accessToken;
          const user = result.user;

          if (user && user.email) {
              if (accounts.some(a => a.username === user.email)) {
                  alert(t('mailSettings.accountExists'));
                  setIsLoading(false);
                  return;
              }

              const newAccount: ImapSmtpSettings = {
                  id: `mail-${Date.now()}`,
                  accountName: 'Outlook/Exchange',
                  username: user.email,
                  imapServer: 'outlook.office365.com',
                  imapPort: 993,
                  smtpServer: 'smtp.office365.com',
                  smtpPort: 587,
                  isMicrosoftAuth: true,
                  accessToken: token
              };

              const updatedAccounts = [...accounts, newAccount];
              setAccounts(updatedAccounts);
              onSave(updatedAccounts, new Date());
          }
      } catch (error: any) {
          console.error("Microsoft Auth Error", error);
          alert(`${t('integrations.errorAccount')}: ${error.message}`);
      } finally {
          setIsLoading(false);
      }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={onClose}>
        <div className="bg-surface rounded-xl shadow-2xl w-full max-w-lg flex flex-col h-[70vh] max-h-[600px] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white flex-shrink-0">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">{t('mailSettings.title')}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Manage your email connections</p>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 text-slate-400 transition-colors"><XIcon /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 bg-white relative flex flex-col">
                <div className="space-y-4 pb-20">
                    
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg mb-6">
                        <h4 className="font-bold text-blue-900 mb-2">Supported Providers</h4>
                        <p className="text-sm text-blue-700">
                            Due to browser security protocols (CORS/TCP restrictions), direct IMAP connections to providers like Yandex, Yahoo, or Custom Domains are not technically possible in a web-only app. 
                            <br/><br/>
                            We provide native API integrations for <strong>Gmail</strong> and <strong>Microsoft Outlook</strong> to ensure secure and real-time data access.
                        </p>
                    </div>

                    {/* Quick Connect Buttons */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <button 
                            onClick={handleGoogleConnect}
                            disabled={isLoading}
                            className="flex flex-col items-center justify-center space-y-2 p-4 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
                        >
                            <GoogleIcon />
                            <span className="text-xs font-medium text-slate-700">{t('mailSettings.connectGoogle')}</span>
                        </button>
                        <button 
                            onClick={handleMicrosoftConnect}
                            disabled={isLoading}
                            className="flex flex-col items-center justify-center space-y-2 p-4 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
                        >
                            <MicrosoftIcon />
                            <span className="text-xs font-medium text-slate-700">Connect Outlook</span>
                        </button>
                    </div>

                    {/* Account List */}
                    {accounts.length > 0 && (
                        <div className="space-y-3 mb-6">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('email.mailboxes')}</h3>
                            {accounts.map(account => (
                                <div key={account.id} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center bg-white shadow-sm">
                                    <div className="flex items-center space-x-3 overflow-hidden">
                                        <div className="p-2 bg-slate-50 rounded-full text-slate-600 flex-shrink-0">
                                            {account.isGmailOauth ? <GoogleIcon /> : account.isMicrosoftAuth ? <MicrosoftIcon /> : <MailIcon width={18} height={18} />}
                                        </div>
                                        <div className="overflow-hidden">
                                            <h4 className="font-bold text-slate-800 text-sm truncate">{account.accountName}</h4>
                                            <p className="text-xs text-slate-500 truncate">{account.username}</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleDelete(account.id)}
                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                    >
                                        <TrashIcon />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};

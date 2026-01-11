
import React, { useState } from 'react';
import type { User } from '../types';
import { GoogleIcon } from './icons/GoogleIcon';
import { LockIcon } from './icons/LockIcon';
import { FolderIcon } from './icons/FolderIcon';

interface GoogleAuthModalProps {
    user: User;
    onClose: () => void;
    onSuccess: () => void;
    t: (key: string) => string;
}

export const GoogleAuthModal: React.FC<GoogleAuthModalProps> = ({ user, onClose, onSuccess, t }) => {
    const [step, setStep] = useState<'account' | 'permissions'>('account');

    const handleSelectAccount = () => {
        setStep('permissions');
    };

    const handleAllow = () => {
        onSuccess();
    };

    const renderAccountStep = () => (
        <>
            <div className="text-center">
                <h2 className="text-2xl font-medium">Choose an account</h2>
                <p className="mt-2 text-sm text-gray-600">to continue to FlowTask</p>
            </div>
            <div className="mt-8">
                <button
                    onClick={handleSelectAccount}
                    className="w-full flex items-center space-x-4 p-3 border rounded-md hover:bg-gray-50 transition-colors"
                >
                    <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full" />
                    <div className="text-left">
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                </button>
            </div>
            <p className="mt-6 text-xs text-gray-500 text-center">
                To continue, Google will share your name, email address, language preference, and profile picture with FlowTask.
            </p>
        </>
    );

    const renderPermissionsStep = () => (
        <>
            <div className="text-center">
                <div className="inline-block"><GoogleIcon /></div>
                <h2 className="text-xl font-medium mt-4">FlowTask wants access to your Google Account</h2>
                <div className="mt-2 flex items-center justify-center space-x-2 p-2 bg-gray-100 rounded-md border text-sm">
                   <img src={user.avatarUrl} alt={user.name} className="w-6 h-6 rounded-full" />
                   <span className="font-semibold">{user.email}</span>
                </div>
            </div>
            <div className="mt-6">
                <p className="text-sm text-gray-700">This will allow FlowTask to:</p>
                <ul className="mt-4 space-y-3 text-sm text-gray-600">
                    <li className="flex items-start space-x-3">
                        <div className="mt-1 flex-shrink-0"><LockIcon /></div>
                        <span><strong>See, edit, share, and permanently delete</strong> all the calendars you can access using Google Calendar</span>
                    </li>
                    <li className="flex items-start space-x-3">
                        <div className="mt-1 flex-shrink-0"><FolderIcon width={16} height={16} /></div>
                        <span><strong>See, edit, create, and delete</strong> all of your Google Drive files (Required for File Repository integration).</span>
                    </li>
                </ul>
            </div>
             <p className="mt-6 text-xs text-gray-500">
                Make sure you trust FlowTask. You may be sharing sensitive info with this site or app.
            </p>
            <div className="mt-8 flex justify-end space-x-4">
                <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-primary hover:bg-blue-50 rounded-md transition-colors">Cancel</button>
                <button onClick={handleAllow} className="px-6 py-2 text-sm font-semibold text-white bg-primary hover:bg-indigo-700 rounded-md transition-colors">Allow</button>
            </div>
        </>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 font-sans" onClick={onClose}>
            <div className="bg-white rounded-lg w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="p-8">
                    {step === 'account' ? renderAccountStep() : renderPermissionsStep()}
                </div>
            </div>
        </div>
    );
};

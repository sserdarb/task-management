
import React, { useState } from 'react';
import { PlusIcon } from './icons/PlusIcon';

interface AvatarSelectorProps {
    currentAvatar: string;
    onSelect: (url: string) => void;
    t: (key: string) => string;
}

const PRESET_AVATARS = [
    'https://i.pravatar.cc/150?u=1',
    'https://i.pravatar.cc/150?u=2',
    'https://i.pravatar.cc/150?u=3',
    'https://i.pravatar.cc/150?u=4',
    'https://i.pravatar.cc/150?u=5',
    'https://i.pravatar.cc/150?u=6',
    'https://i.pravatar.cc/150?u=7',
    'https://i.pravatar.cc/150?u=8',
];

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({ currentAvatar, onSelect, t }) => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            onSelect(url);
        }
    };

    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('admin.selectAvatar')}</label>
            <div className="flex items-center space-x-4 mb-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary">
                    <img 
                        src={previewUrl || currentAvatar || 'https://via.placeholder.com/150'} 
                        alt="Selected Avatar" 
                        className="w-full h-full object-cover"
                    />
                </div>
                <label className="cursor-pointer bg-slate-100 text-slate-700 px-3 py-2 rounded-md hover:bg-slate-200 text-sm flex items-center space-x-2">
                    <PlusIcon />
                    <span>{t('common.upload')}</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
            </div>
            <div className="grid grid-cols-4 gap-2">
                {PRESET_AVATARS.map((url, index) => (
                    <button
                        key={index}
                        type="button"
                        onClick={() => { setPreviewUrl(null); onSelect(url); }}
                        className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all hover:scale-110 ${currentAvatar === url ? 'border-primary ring-2 ring-offset-1 ring-primary' : 'border-transparent hover:border-slate-300'}`}
                    >
                        <img src={url} alt={`Avatar ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                ))}
            </div>
        </div>
    );
};

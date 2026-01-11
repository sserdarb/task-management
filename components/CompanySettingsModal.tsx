
import React, { useState, useEffect } from 'react';
import type { Company } from '../types';
import { XIcon } from './icons/XIcon';

interface CompanySettingsModalProps {
  company: Company;
  onClose: () => void;
  onUpdate: (updatedCompany: Company) => void;
  t: (key: string) => string;
}

export const CompanySettingsModal: React.FC<CompanySettingsModalProps> = ({ company, onClose, onUpdate, t }) => {
  const [logoUrl, setLogoUrl] = useState('');
  const [themeColor, setThemeColor] = useState('#4f46e5');

  useEffect(() => {
    setLogoUrl(company.logoUrl || '');
    setThemeColor(company.themeColor || '#4f46e5');
  }, [company]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
        ...company,
        logoUrl: logoUrl,
        themeColor: themeColor
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-surface rounded-lg shadow-2xl w-full max-w-lg flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-on-surface">{t('companySettings.title')}</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 text-muted"><XIcon /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-6">
            <div>
                <label className="block text-sm font-medium text-on-surface mb-1">{t('companySettings.logoUrl')}</label>
                <input 
                    type="url" 
                    value={logoUrl} 
                    onChange={e => setLogoUrl(e.target.value)} 
                    className="w-full p-2 border rounded-md" 
                    placeholder={t('companySettings.logoPlaceholder')} 
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-on-surface mb-1">{t('companySettings.themeColor')}</label>
                <div className="flex items-center space-x-3">
                    <input 
                        type="color" 
                        value={themeColor} 
                        onChange={e => setThemeColor(e.target.value)} 
                        className="h-10 w-20 border rounded-md cursor-pointer" 
                    />
                    <input 
                        type="text" 
                        value={themeColor} 
                        onChange={e => setThemeColor(e.target.value)} 
                        className="flex-1 p-2 border rounded-md" 
                    />
                </div>
            </div>

            {/* Preview Section */}
            <div className="border p-4 rounded-md bg-slate-50">
                <h3 className="text-sm font-semibold mb-2">{t('companySettings.preview')}</h3>
                <div className="flex items-center space-x-4">
                    {logoUrl ? (
                         <img src={logoUrl} alt="Logo Preview" className="h-10 object-contain" />
                    ) : (
                        <span className="text-xl font-bold" style={{ color: themeColor }}>FlowTask</span>
                    )}
                    <button type="button" className="px-4 py-2 rounded-md text-white text-sm" style={{ backgroundColor: themeColor }}>
                        Button Preview
                    </button>
                </div>
            </div>

          </div>
          <div className="p-4 border-t border-slate-200 flex justify-end items-center space-x-3">
            <button type="button" onClick={onClose} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-200">{t('common.cancel')}</button>
            <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md hover:bg-indigo-700" style={{ backgroundColor: themeColor }}>{t('common.save')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

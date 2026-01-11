
import React, { useState } from 'react';
import type { Company, User, Id } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { UserIcon } from './icons/UserIcon';
import { CogIcon } from './icons/CogIcon';
import { AvatarSelector } from './AvatarSelector';

interface AdminViewProps {
  companies: Company[];
  users: User[];
  onAddCompany: (name: string, ownerId: Id) => void;
  onUpdateCompany: (company: Company) => void;
  onAddUser: (user: Omit<User, 'id' | 'mailSettings'>) => void;
  onUpdateUserRole: (userId: Id, newRole: 'owner' | 'member') => void;
  onImpersonate: (user: User) => void;
  t: (key: string) => string;
}

export const AdminView: React.FC<AdminViewProps> = ({ companies, users, onAddCompany, onUpdateCompany, onAddUser, onUpdateUserRole, onImpersonate, t }) => {
  const [activeTab, setActiveTab] = useState<'companies' | 'users'>('companies');
  
  // Company Form State
  const [companyName, setCompanyName] = useState('');
  const [companyOwnerId, setCompanyOwnerId] = useState<Id>('');
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  // User Form State
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userCompanyId, setUserCompanyId] = useState<Id>('');
  const [userRole, setUserRole] = useState<'owner' | 'member'>('member');
  const [userAvatar, setUserAvatar] = useState('https://i.pravatar.cc/150');

  const handleCreateCompany = (e: React.FormEvent) => {
      e.preventDefault();
      if (!companyName.trim()) return;
      onAddCompany(companyName, companyOwnerId);
      setCompanyName('');
      setCompanyOwnerId('');
  }
  
  const handleUpdateCompany = (e: React.FormEvent) => {
      e.preventDefault();
      if (!editingCompany) return;
      onUpdateCompany(editingCompany);
      setEditingCompany(null);
  }

  const handleCreateUser = (e: React.FormEvent) => {
      e.preventDefault();
      if (!userName.trim() || !userEmail.trim()) return;
      
      onAddUser({
          name: userName,
          email: userEmail,
          password: userPassword || 'password', // Default password if empty
          avatarUrl: userAvatar,
          companyId: userCompanyId || (companies.length > 0 ? companies[0].id : 'company-1'),
          role: userRole
      });

      setUserName('');
      setUserEmail('');
      setUserPassword('');
      setUserAvatar('https://i.pravatar.cc/150');
  };

  return (
    <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto bg-slate-50">
        <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-slate-800">{t('admin.title')}</h2>
            
            <div className="flex space-x-4 border-b border-slate-200 mb-6">
                <button 
                    onClick={() => setActiveTab('companies')}
                    className={`pb-2 px-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'companies' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Companies
                </button>
                <button 
                    onClick={() => setActiveTab('users')}
                    className={`pb-2 px-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'users' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Users
                </button>
            </div>

            {activeTab === 'companies' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Company List */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-lg text-slate-700">Existing Companies</h3>
                        {companies.map(company => (
                            <div key={company.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex justify-between items-center">
                                <div className="flex items-center space-x-3">
                                    {company.logoUrl ? (
                                        <img src={company.logoUrl} alt={company.name} className="w-10 h-10 object-contain rounded" />
                                    ) : (
                                        <div className="w-10 h-10 bg-indigo-100 rounded flex items-center justify-center text-indigo-600 font-bold">
                                            {company.name.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <h4 className="font-bold text-slate-800">{company.name}</h4>
                                        <p className="text-xs text-slate-500">ID: {company.id}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setEditingCompany(company)}
                                    className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded transition-colors"
                                >
                                    <CogIcon />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Add/Edit Company Form */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 h-fit">
                        <h3 className="font-semibold text-lg text-slate-700 mb-4">
                            {editingCompany ? 'Edit Company' : 'Add New Company'}
                        </h3>
                        <form onSubmit={editingCompany ? handleUpdateCompany : handleCreateCompany} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                                <input 
                                    type="text" 
                                    value={editingCompany ? editingCompany.name : companyName} 
                                    onChange={e => editingCompany ? setEditingCompany({...editingCompany, name: e.target.value}) : setCompanyName(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded-md"
                                    required
                                />
                            </div>
                            {editingCompany && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Logo URL</label>
                                    <input 
                                        type="url" 
                                        value={editingCompany.logoUrl || ''} 
                                        onChange={e => setEditingCompany({...editingCompany, logoUrl: e.target.value})}
                                        className="w-full p-2 border border-slate-300 rounded-md"
                                        placeholder="https://..."
                                    />
                                </div>
                            )}
                            {editingCompany && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Theme Color</label>
                                    <div className="flex items-center space-x-2">
                                        <input 
                                            type="color" 
                                            value={editingCompany.themeColor || '#4f46e5'} 
                                            onChange={e => setEditingCompany({...editingCompany, themeColor: e.target.value})}
                                            className="h-9 w-16 p-0 border border-slate-300 rounded-md"
                                        />
                                        <input 
                                            type="text" 
                                            value={editingCompany.themeColor || '#4f46e5'} 
                                            onChange={e => setEditingCompany({...editingCompany, themeColor: e.target.value})}
                                            className="flex-1 p-2 border border-slate-300 rounded-md"
                                        />
                                    </div>
                                </div>
                            )}
                            <div className="flex justify-end space-x-2 pt-2">
                                {editingCompany && (
                                    <button 
                                        type="button" 
                                        onClick={() => setEditingCompany(null)}
                                        className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-md"
                                    >
                                        Cancel
                                    </button>
                                )}
                                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium">
                                    {editingCompany ? 'Update Company' : 'Create Company'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* User List */}
                    <div className="lg:col-span-2 space-y-4">
                        <h3 className="font-semibold text-lg text-slate-700">Users</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {users.map(user => {
                                const userCompany = companies.find(c => c.id === user.companyId);
                                return (
                                    <div key={user.id} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 flex flex-col space-y-3">
                                        <div className="flex items-center space-x-3">
                                            <img src={user.avatarUrl} alt={user.name} className="w-10 h-10 rounded-full bg-slate-200" />
                                            <div className="min-w-0 flex-1">
                                                <h4 className="font-bold text-slate-800 truncate">{user.name}</h4>
                                                <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                            </div>
                                            <span className={`text-[10px] px-2 py-1 rounded-full uppercase font-bold ${user.role === 'owner' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                                                {user.role}
                                            </span>
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            Company: <span className="font-medium text-slate-700">{userCompany?.name || 'Unknown'}</span>
                                        </div>
                                        <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                                            <button 
                                                onClick={() => onImpersonate(user)}
                                                className="text-xs text-primary hover:underline"
                                            >
                                                Impersonate
                                            </button>
                                            <div className="flex space-x-1">
                                                <button 
                                                    onClick={() => onUpdateUserRole(user.id, 'member')}
                                                    className={`px-2 py-1 text-[10px] rounded ${user.role === 'member' ? 'bg-slate-200 text-slate-800' : 'hover:bg-slate-100 text-slate-500'}`}
                                                >
                                                    Member
                                                </button>
                                                <button 
                                                    onClick={() => onUpdateUserRole(user.id, 'owner')}
                                                    className={`px-2 py-1 text-[10px] rounded ${user.role === 'owner' ? 'bg-slate-200 text-slate-800' : 'hover:bg-slate-100 text-slate-500'}`}
                                                >
                                                    Owner
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Add User Form */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 h-fit">
                        <h3 className="font-semibold text-lg text-slate-700 mb-4">Add New User</h3>
                        <form onSubmit={handleCreateUser} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <input 
                                    type="text" 
                                    value={userName} 
                                    onChange={e => setUserName(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded-md"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                <input 
                                    type="email" 
                                    value={userEmail} 
                                    onChange={e => setUserEmail(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded-md"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                                <input 
                                    type="password" 
                                    value={userPassword} 
                                    onChange={e => setUserPassword(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded-md"
                                    placeholder="Default: password"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
                                <select 
                                    value={userCompanyId} 
                                    onChange={e => setUserCompanyId(e.target.value)}
                                    className="w-full p-2 border border-slate-300 rounded-md"
                                >
                                    <option value="">Select Company</option>
                                    {companies.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                                <select 
                                    value={userRole} 
                                    onChange={e => setUserRole(e.target.value as 'owner' | 'member')}
                                    className="w-full p-2 border border-slate-300 rounded-md"
                                >
                                    <option value="member">Member</option>
                                    <option value="owner">Owner</option>
                                </select>
                            </div>
                            
                            <AvatarSelector currentAvatar={userAvatar} onSelect={setUserAvatar} t={t} />

                            <button type="submit" className="w-full mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium flex items-center justify-center space-x-2">
                                <PlusIcon width={16} height={16} />
                                <span>Create User</span>
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    </main>
  );
};

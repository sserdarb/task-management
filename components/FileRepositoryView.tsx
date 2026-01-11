
import React, { useState, useEffect } from 'react';
import type { FileItem } from '../types';
import { listFiles, uploadFile, deleteFile, createFolder } from '../services/googleDrive';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { RefreshIcon } from './icons/RefreshIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { FileIcon } from './icons/FileIcon';
import { GoogleIcon } from './icons/GoogleIcon';
import { FolderIcon } from './icons/FolderIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { XIcon } from './icons/XIcon';

interface FileRepositoryViewProps {
    accessToken: string | null;
    t: (key: string) => string;
    onConnect: () => void;
}

interface Breadcrumb {
    id: string;
    name: string;
}

const ROOT_ID = '1xkGUbas07hYXL2lIndHLN9LPjFDo5f_N';

export const FileRepositoryView: React.FC<FileRepositoryViewProps> = ({ accessToken, t, onConnect }) => {
    const [files, setFiles] = useState<FileItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // Navigation State
    const [currentFolderId, setCurrentFolderId] = useState(ROOT_ID);
    const [breadcrumbs, setBreadcrumbs] = useState<Breadcrumb[]>([{ id: ROOT_ID, name: 'Home' }]);
    
    // Create Folder State
    const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');

    const fetchFiles = async () => {
        if (!accessToken) return;
        setIsLoading(true);
        setError(null);
        try {
            const fileList = await listFiles(accessToken, currentFolderId);
            setFiles(fileList);
        } catch (err: any) {
            console.error(err);
            setError(t('files.errorLoading'));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (accessToken) {
            fetchFiles();
        }
    }, [accessToken, currentFolderId]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!accessToken || !e.target.files || e.target.files.length === 0) return;
        
        setIsUploading(true);
        setError(null);
        try {
            await uploadFile(e.target.files[0], currentFolderId, accessToken);
            await fetchFiles(); // Refresh list
        } catch (err: any) {
            console.error(err);
            setError(t('files.errorUploading'));
        } finally {
            setIsUploading(false);
            e.target.value = '';
        }
    };

    const handleCreateFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!accessToken || !newFolderName.trim()) return;

        setIsUploading(true); // Reuse uploading spinner
        try {
            await createFolder(newFolderName, currentFolderId, accessToken);
            setNewFolderName('');
            setIsCreateFolderOpen(false);
            await fetchFiles();
        } catch (err: any) {
            setError(t('files.errorCreatingFolder'));
        } finally {
            setIsUploading(false);
        }
    };

    const handleDelete = async (fileId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!accessToken || !window.confirm(t('files.confirmDelete'))) return;
        
        try {
            await deleteFile(fileId, accessToken);
            setFiles(prev => prev.filter(f => f.id !== fileId));
        } catch (err: any) {
            console.error(err);
            setError(t('files.errorDeleting'));
        }
    };

    const handleFolderClick = (folderId: string, folderName: string) => {
        setBreadcrumbs(prev => [...prev, { id: folderId, name: folderName }]);
        setCurrentFolderId(folderId);
    };

    const handleBreadcrumbClick = (index: number) => {
        const target = breadcrumbs[index];
        setBreadcrumbs(prev => prev.slice(0, index + 1));
        setCurrentFolderId(target.id);
    };

    // Separate folders and files
    const folderItems = files.filter(f => f.mimeType === 'application/vnd.google-apps.folder');
    const fileItems = files.filter(f => f.mimeType !== 'application/vnd.google-apps.folder');

    if (!accessToken) {
        return (
            <main className="flex-1 p-8 bg-slate-50 flex flex-col items-center justify-center">
                <div className="bg-white p-8 rounded-lg shadow-md max-w-md text-center">
                    <div className="inline-block p-4 bg-indigo-50 rounded-full mb-4">
                        <GoogleIcon width={24} height={24} />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">{t('files.connectTitle')}</h2>
                    <p className="text-slate-600 mb-6">{t('files.connectDesc')}</p>
                    <button 
                        onClick={onConnect}
                        className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                    >
                        {t('files.connectBtn')}
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto bg-slate-50 flex flex-col">
            <div className="max-w-6xl mx-auto w-full">
                {/* Header & Actions */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">{t('files.title')}</h2>
                        {/* Breadcrumbs */}
                        <div className="flex items-center space-x-1 mt-2 text-sm text-slate-600 overflow-x-auto">
                            {breadcrumbs.map((crumb, index) => (
                                <React.Fragment key={crumb.id}>
                                    <button 
                                        onClick={() => handleBreadcrumbClick(index)}
                                        className={`hover:text-primary whitespace-nowrap ${index === breadcrumbs.length - 1 ? 'font-bold text-slate-900' : ''}`}
                                    >
                                        {crumb.name}
                                    </button>
                                    {index < breadcrumbs.length - 1 && <ChevronRightIcon width={14} height={14} />}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                    <div className="flex space-x-3">
                        <button 
                            onClick={fetchFiles}
                            disabled={isLoading}
                            className="p-2 bg-white border border-slate-300 rounded-md text-slate-600 hover:bg-slate-50"
                            title={t('header.refresh')}
                        >
                            <RefreshIcon />
                        </button>
                        <button
                            onClick={() => setIsCreateFolderOpen(true)}
                            className="flex items-center space-x-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-50 transition-colors"
                        >
                            <FolderIcon width={18} height={18} />
                            <span>{t('files.newFolder')}</span>
                        </button>
                        <label className={`flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors cursor-pointer ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                            {isUploading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <PlusIcon />
                            )}
                            <span>{isUploading ? t('files.uploading') : t('files.upload')}</span>
                            <input 
                                type="file" 
                                className="hidden" 
                                onChange={handleUpload} 
                                disabled={isUploading}
                            />
                        </label>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6 animate-fadeIn">
                        {error}
                    </div>
                )}

                {/* Create Folder Inline Modal */}
                {isCreateFolderOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50" onClick={() => setIsCreateFolderOpen(false)}>
                        <div className="bg-white p-6 rounded-lg shadow-xl w-80" onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-lg">{t('files.newFolder')}</h3>
                                <button onClick={() => setIsCreateFolderOpen(false)}><XIcon /></button>
                            </div>
                            <form onSubmit={handleCreateFolder}>
                                <input 
                                    type="text" 
                                    value={newFolderName}
                                    onChange={e => setNewFolderName(e.target.value)}
                                    placeholder={t('files.folderNamePlaceholder')}
                                    className="w-full p-2 border border-slate-300 rounded mb-4"
                                    autoFocus
                                />
                                <div className="flex justify-end space-x-2">
                                    <button type="button" onClick={() => setIsCreateFolderOpen(false)} className="px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded">{t('common.cancel')}</button>
                                    <button type="submit" disabled={!newFolderName.trim()} className="px-3 py-1.5 text-sm bg-primary text-white rounded hover:bg-indigo-700">{t('common.create')}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[1,2,3,4,5,6].map(i => (
                            <div key={i} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 animate-pulse h-24"></div>
                        ))}
                    </div>
                ) : files.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-lg border border-slate-200 border-dashed">
                        <div className="text-slate-300 mb-4 inline-block">
                            <FolderIcon width={48} height={48} />
                        </div>
                        <h3 className="text-lg font-medium text-slate-700">{t('files.emptyTitle')}</h3>
                        <p className="text-slate-500">{t('files.emptyDesc')}</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Folders Section */}
                        {folderItems.length > 0 && (
                            <div>
                                <h3 className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider">{t('files.folders')}</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {folderItems.map(folder => (
                                        <div 
                                            key={folder.id} 
                                            onClick={() => handleFolderClick(folder.id, folder.name)}
                                            className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 hover:shadow-md hover:border-primary cursor-pointer transition-all flex items-center space-x-3 group"
                                        >
                                            <div className="p-2 bg-amber-50 text-amber-500 rounded-lg">
                                                <FolderIcon />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-slate-800 text-sm truncate" title={folder.name}>{folder.name}</p>
                                                <p className="text-xs text-slate-400">{new Date(folder.createdTime).toLocaleDateString()}</p>
                                            </div>
                                            <button 
                                                onClick={(e) => handleDelete(folder.id, e)}
                                                className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                                title={t('common.delete')}
                                            >
                                                <TrashIcon width={14} height={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Files Section */}
                        {fileItems.length > 0 && (
                            <div>
                                <h3 className="text-sm font-semibold text-slate-500 mb-3 uppercase tracking-wider">{t('files.files')}</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {fileItems.map(file => (
                                        <div key={file.id} className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-shadow group flex flex-col justify-between h-full">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                                    {file.thumbnailLink ? (
                                                        <img src={file.thumbnailLink} alt={file.name} className="w-8 h-8 object-cover rounded" />
                                                    ) : (
                                                        <FileIcon />
                                                    )}
                                                </div>
                                                <button 
                                                    onClick={(e) => handleDelete(file.id, e)}
                                                    className="text-slate-300 hover:text-red-500 transition-colors p-1 opacity-0 group-hover:opacity-100"
                                                    title={t('common.delete')}
                                                >
                                                    <TrashIcon width={14} height={14} />
                                                </button>
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-slate-800 text-sm truncate mb-1" title={file.name}>{file.name}</h3>
                                                <p className="text-xs text-slate-500 mb-3">{new Date(file.createdTime).toLocaleDateString()}</p>
                                                
                                                <a 
                                                    href={file.webViewLink} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="flex items-center justify-center space-x-2 w-full py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded transition-colors"
                                                >
                                                    <DownloadIcon width={12} height={12} />
                                                    <span>{t('inbox.viewDetails')}</span>
                                                </a>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
};

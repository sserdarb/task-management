
import { FileItem } from '../types';

const ROOT_FOLDER_ID = '1xkGUbas07hYXL2lIndHLN9LPjFDo5f_N';

export const listFiles = async (accessToken: string, folderId: string = ROOT_FOLDER_ID): Promise<FileItem[]> => {
    try {
        const query = `'${folderId}' in parents and trashed = false`;
        const response = await fetch(
            `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id, name, mimeType, webViewLink, iconLink, thumbnailLink, createdTime, size)&orderBy=folder,createdTime desc`,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error(`Drive API Error: ${response.statusText}`);
        }

        const data = await response.json();
        return data.files || [];
    } catch (error) {
        console.error('Error listing files:', error);
        throw error;
    }
};

export const getFolderDetails = async (folderId: string, accessToken: string): Promise<{id: string, name: string}> => {
    if (folderId === ROOT_FOLDER_ID) return { id: ROOT_FOLDER_ID, name: 'Root' };
    
    try {
        const response = await fetch(
            `https://www.googleapis.com/drive/v3/files/${folderId}?fields=id,name`,
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );
        return await response.json();
    } catch (e) {
        return { id: folderId, name: 'Unknown Folder' };
    }
};

export const createFolder = async (folderName: string, parentId: string, accessToken: string): Promise<any> => {
    const metadata = {
        name: folderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [parentId],
    };

    try {
        const response = await fetch(
            'https://www.googleapis.com/drive/v3/files',
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(metadata),
            }
        );

        if (!response.ok) {
            throw new Error(`Create Folder Error: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error creating folder:', error);
        throw error;
    }
};

export const uploadFile = async (file: File, folderId: string = ROOT_FOLDER_ID, accessToken: string): Promise<any> => {
    const metadata = {
        name: file.name,
        parents: [folderId],
    };

    const formData = new FormData();
    formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    formData.append('file', file);

    try {
        const response = await fetch(
            'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                body: formData,
            }
        );

        if (!response.ok) {
            throw new Error(`Upload Error: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('Error uploading file:', error);
        throw error;
    }
};

export const deleteFile = async (fileId: string, accessToken: string): Promise<void> => {
    try {
        const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Delete Error: ${response.statusText}`);
        }
    } catch (error) {
        console.error('Error deleting file:', error);
        throw error;
    }
};

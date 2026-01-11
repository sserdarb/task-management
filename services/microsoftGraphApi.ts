
import { InboxItem } from '../types';

export const fetchMicrosoftMessages = async (accessToken: string, maxResults: number = 20): Promise<any[]> => {
  try {
    const response = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messages?$top=${maxResults}&$select=id,subject,bodyPreview,body,from,toRecipients,receivedDateTime,isRead,hasAttachments`, {
      headers: { 
          Authorization: `Bearer ${accessToken}`,
          'Prefer': 'outlook.body-content-type="text"'
      }
    });
    
    if (!response.ok) {
        if (response.status === 401) throw new Error("UNAUTHORIZED");
        throw new Error(`Microsoft Graph API Error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.value || [];
  } catch (error: any) {
    console.error('Error fetching Microsoft messages:', error);
    throw error;
  }
};

export const convertMicrosoftToInboxItem = (msg: any, accountId: string, ownerId: string): InboxItem => {
    return {
        id: msg.id,
        source: 'email',
        sender: msg.from?.emailAddress?.name || msg.from?.emailAddress?.address || 'Unknown',
        to: msg.toRecipients?.map((r: any) => r.emailAddress.address).join(', ') || '',
        title: msg.subject || '(No Subject)',
        content: msg.body?.content || msg.bodyPreview || '',
        timestamp: new Date(msg.receivedDateTime),
        accountId: accountId,
        folder: 'inbox', 
        read: msg.isRead,
        ownerId: ownerId,
        attachments: msg.hasAttachments ? [{ name: 'Attachment', url: '#', type: 'other' }] : [] // Basic attachment indicator
    };
};


import { InboxItem } from '../types';

export const fetchGmailMessages = async (accessToken: string, maxResults: number = 20): Promise<any[]> => {
  try {
    const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}&q=in:inbox`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    
    if (!response.ok) {
        if (response.status === 401) {
            throw new Error("UNAUTHORIZED"); 
        }
        if (response.status === 403) {
            // Check if it's a scope issue or just general forbidden
            throw new Error("FORBIDDEN");
        }
        throw new Error(`Gmail API Error: ${response.status}`);
    }
    
    const data = await response.json();
    return data.messages || [];
  } catch (error: any) {
    console.error('Error fetching Gmail messages:', error);
    throw error;
  }
};

export const fetchGmailMessageDetails = async (accessToken: string, messageId: string): Promise<any> => {
  try {
    const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (!response.ok) {
        if (response.status === 401) throw new Error("UNAUTHORIZED");
        throw new Error(`Gmail Details Error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    // console.error('Error fetching Gmail message details:', error); // Suppress noise
    throw error;
  }
};

const getHeader = (headers: any[], name: string) => {
    if (!headers) return '';
    const header = headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase());
    return header ? header.value : '';
};

// Helper to decode Base64Url format used by Gmail
const decodeBase64 = (data: string): string => {
    try {
        if (!data) return "";
        let base64 = data.replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4) {
            base64 += '=';
        }
        return decodeURIComponent(escape(window.atob(base64)));
    } catch (e) {
        return data || "";
    }
};

const findBody = (payload: any, mimeType: string): string | null => {
    if (payload.body && payload.body.data && payload.mimeType === mimeType) {
        return decodeBase64(payload.body.data);
    }
    if (payload.parts) {
        for (const part of payload.parts) {
            if (part.mimeType === mimeType && part.body && part.body.data) {
                return decodeBase64(part.body.data);
            }
            if (part.parts) {
                const found = findBody(part, mimeType);
                if (found) return found;
            }
        }
    }
    return null;
};

const getBody = (payload: any): string => {
    if (!payload) return '';
    let body = findBody(payload, 'text/html');
    if (!body) body = findBody(payload, 'text/plain');
    if (!body) return payload.snippet || '';
    return body;
};

export const convertGmailToInboxItem = (gmailMsg: any, accountId: string, ownerId: string): InboxItem => {
    const headers = gmailMsg.payload.headers;
    const subject = getHeader(headers, 'Subject') || '(No Subject)';
    const from = getHeader(headers, 'From') || 'Unknown';
    const to = getHeader(headers, 'To');
    const dateStr = getHeader(headers, 'Date');
    
    let timestamp = new Date();
    if (dateStr) {
        timestamp = new Date(dateStr);
        if (isNaN(timestamp.getTime())) timestamp = new Date();
    } else {
        timestamp = new Date(parseInt(gmailMsg.internalDate));
    }
    
    const body = getBody(gmailMsg.payload);

    return {
        id: gmailMsg.id,
        source: 'email',
        sender: from,
        to: to,
        title: subject,
        content: body,
        timestamp: timestamp,
        accountId: accountId,
        folder: 'inbox', 
        read: !gmailMsg.labelIds.includes('UNREAD'),
        ownerId: ownerId,
        attachments: [] 
    };
};

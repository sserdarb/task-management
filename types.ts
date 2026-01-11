

export type Id = string | number;

export type ColumnId = 'todo' | 'inprogress' | 'done';

export type View = 'kanban' | 'calendar' | 'archived' | 'meetings' | 'integrations' | 'admin' | 'chat' | 'files' | 'email';

export type Language = 'tr' | 'en' | 'de' | 'sv';

export interface ImapSmtpSettings {
    id: string;
    accountName: string; // e.g. "Work Email" or the email address itself
    imapServer: string;
    imapPort: number;
    smtpServer: string;
    smtpPort: number;
    username: string;
    appPassword?: string;
    isGmailOauth?: boolean;
    isMicrosoftAuth?: boolean;
    accessToken?: string; // Temporary storage for session
}

export interface Company {
    id: Id;
    name: string;
    ownerId: Id; // The user ID of the company admin/owner
    logoUrl?: string;
    themeColor?: string; // Hex code
}

export interface User {
  id: Id;
  name: string;
  avatarUrl: string;
  email: string;
  password?: string;
  mailSettings: ImapSmtpSettings[]; // Changed from object | null to array
  companyId: Id;
  role: 'owner' | 'member' | 'master_admin';
}

// Deprecated in favor of InboxItem, but kept for legacy compat if needed temporarily
export interface Email {
  id: Id;
  sender: string;
  subject: string;
  body: string;
}

export type InboxSource = 'email' | 'whatsapp' | 'messenger';

export interface Attachment {
    name: string;
    url: string;
    type: 'image' | 'document' | 'other';
    size?: string;
}

export interface InboxItem {
    id: Id;
    source: InboxSource;
    sender: string;
    to?: string; // Add recipient for context
    title: string; // Subject for email, truncated message for chat
    content: string; // Body
    timestamp: Date;
    attachments?: Attachment[];
    read?: boolean;
    folder?: 'inbox' | 'sent' | 'trash';
    accountId?: string; // To link to specific ImapSmtpSettings
    ownerId?: Id; // The user who owns this item
}

export interface Filter {
  id: Id;
  type: 'sender' | 'keyword' | 'assignee';
  value: string;
}

export interface Column {
  id: ColumnId;
  title: string;
  color: string;
}

export interface Subtask {
    id: string;
    title: string;
    completed: boolean;
}

export interface Comment {
    id: string;
    userId: Id;
    content: string;
    timestamp: Date;
}

export interface Task {
  id: Id;
  columnId: ColumnId;
  title:string;
  content: string;
  assigneeId: Id | null;
  estimatedHours: number;
  loggedHours: number;
  dueDate: string | null;
  isArchived?: boolean;
  fileName?: string;
  fileUrl?: string;
  subtasks: Subtask[];
  comments?: Comment[];
  originalSender?: string; // For tasks created from Inbox
  source?: InboxSource; // For tasks created from Inbox
  watchers?: Id[]; // Users following this task
}

export type NotificationType = 'assignment' | 'status_change' | 'due_date' | 'integration' | 'chat';

export interface Notification {
    id: Id;
    type: NotificationType;
    message: string;
    read: boolean;
    timestamp: Date;
    taskId: Id | null;
}

export type HistoryAction = 'create' | 'update' | 'move' | 'delete';

export interface TaskHistoryEvent {
    id: Id;
    taskId: Id;
    userId: Id;
    action: HistoryAction;
    details: string;
    timestamp: Date;
}

export interface Meeting {
    id: Id;
    title: string;
    date: Date;
    sender: string;
    sourceEmailId: Id | null;
    platform: 'email' | 'teams' | 'google';
    link?: string;
}

export interface Integrations {
  googleCalendarConnected: boolean;
  hubspotConnected: boolean;
  zapierConnected: boolean;
  apifyConnected: boolean;
  salesforceConnected: boolean;
  zohoConnected: boolean;
  pipedriveConnected: boolean;
  whatsappConnected: boolean;
  messengerConnected: boolean;
  microsoftTeamsConnected: boolean;
  slackConnected: boolean;
  trelloConnected: boolean;
  githubConnected: boolean;
  dropboxConnected: boolean;
}

export interface ContextMenuState {
    isOpen: boolean;
    x: number;
    y: number;
    type: 'task' | 'inboxItem';
    targetId: Id;
    data?: any; // To pass the object itself if needed
}

export interface ChatMessage {
    id: string;
    userId: Id;
    userName: string;
    userAvatar: string;
    content: string;
    timestamp: any; // Firestore Timestamp or Date
    attachmentUrl?: string;
    attachmentName?: string;
    companyId: Id;
}

export interface FileItem {
    id: string;
    name: string;
    mimeType: string;
    webViewLink: string;
    iconLink: string;
    thumbnailLink?: string;
    createdTime: string;
    size?: string;
}
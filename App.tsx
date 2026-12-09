
import { geminiIstemcisi } from './services/gemini';
import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { KanbanBoard } from './components/KanbanBoard';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Login } from './components/Login';
import { LandingPage } from './components/LandingPage';
import type { Task, Column, User, ColumnId, Id, Filter, Notification, NotificationType, TaskHistoryEvent, HistoryAction, ImapSmtpSettings, Company, View, Integrations, InboxItem, ContextMenuState, Language } from './types';
import { TaskHistoryModal } from './components/TaskHistoryModal';
import { NewTaskModal } from './components/NewTaskModal';
import { MailSettingsModal } from './components/MailSettingsModal';
import { DraggableInboxItem } from './components/InboxItem';
import { KanbanTask } from './components/KanbanTask';
import { CalendarView } from './components/CalendarView';
import { ArchivedTasksView } from './components/ArchivedTasksView';
import { MeetingsView } from './components/MeetingsView';
import { IntegrationsView } from './components/IntegrationsView';
import { AdminView } from './components/AdminView';
import { ChatView } from './components/ChatView';
import { FileRepositoryView } from './components/FileRepositoryView';
import { EmailView } from './components/EmailView';
import { CompanySettingsModal } from './components/CompanySettingsModal';
import { ContextMenu, ContextMenuItem } from './components/ContextMenu';
import { InboxItemDetailModal } from './components/InboxItemDetailModal';
import { EmailPreviewModal } from './components/EmailPreviewModal';
import { translations } from './translations';
import { auth, db } from './services/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query, serverTimestamp, setDoc } from 'firebase/firestore';
import { TaskDetailModal } from './components/TaskDetailModal';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { TrashIcon } from './components/icons/TrashIcon';
import { ArchiveIcon } from './components/icons/ArchiveIcon';
import { LayoutGridIcon } from './components/icons/LayoutGridIcon';
import { GoogleAuthModal } from './components/GoogleAuthModal';
import { fetchGmailMessages, fetchGmailMessageDetails, convertGmailToInboxItem } from './services/gmailApi';
import { fetchMicrosoftMessages, convertMicrosoftToInboxItem } from './services/microsoftGraphApi';


const App: React.FC = () => {
  // Data states
  const [columns, setColumns] = useState<Map<ColumnId, Column>>(new Map([
      ['todo', { id: 'todo', title: 'To Do', color: 'border-blue-500' }],
      ['inprogress', { id: 'inprogress', title: 'In Progress', color: 'border-amber-500' }],
      ['done', { id: 'done', title: 'Done', color: 'border-green-500' }]
  ]));
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inboxItems, setInboxItems] = useState<InboxItem[]>([]); 
  const [users, setUsers] = useState<User[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  
  const [filters, setFilters] = useState<Filter[]>(() => {
      const saved = localStorage.getItem('flowtask_filters');
      return saved ? JSON.parse(saved) : [];
  });

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [taskHistory, setTaskHistory] = useState<TaskHistoryEvent[]>([]);
  const [integrations, setIntegrations] = useState<Integrations>({
    googleCalendarConnected: false,
    hubspotConnected: false,
    zapierConnected: false,
    apifyConnected: false,
    salesforceConnected: false,
    zohoConnected: false,
    pipedriveConnected: false,
    whatsappConnected: false,
    messengerConnected: false,
    microsoftTeamsConnected: false,
    slackConnected: false,
    trelloConnected: false,
    githubConnected: false,
    dropboxConnected: false,
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [gmailTokens, setGmailTokens] = useState<Record<string, string>>({}); 
  const [originalUser, setOriginalUser] = useState<User | null>(null); 
  const [showLandingPage, setShowLandingPage] = useState(true);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);
  const [needsGmailReconnect, setNeedsGmailReconnect] = useState(false);

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [activeInboxItem, setActiveInboxItem] = useState<InboxItem | null>(null);
  const [viewingHistoryForTask, setViewingHistoryForTask] = useState<Task | null>(null);
  const [viewingInboxItem, setViewingInboxItem] = useState<InboxItem | null>(null);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [newTaskInitialData, setNewTaskInitialData] = useState<{title: string, content: string, fileName?: string, sourceInboxItemId?: string} | undefined>(undefined);
  const [isMailSettingsModalOpen, setIsMailSettingsModalOpen] = useState(false);
  const [isCompanySettingsModalOpen, setIsCompanySettingsModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState<View>('kanban'); 
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [language, setLanguage] = useState<Language>('tr');
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState<Task | null>(null);
  const [isGoogleAuthModalOpen, setIsGoogleAuthModalOpen] = useState(false);
  const [previewEmailTask, setPreviewEmailTask] = useState<Task | null>(null);

  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
      isOpen: false,
      x: 0,
      y: 0,
      type: 'task', 
      targetId: '',
  });

  const t = (key: string): string => {
    const keys = key.split('.');
    let result: any = translations[language];
    for (const k of keys) {
      result = result?.[k];
      if (result === undefined) {
        let fallbackResult: any = translations.en;
        for (const fk of keys) {
            fallbackResult = fallbackResult?.[fk];
        }
        return fallbackResult || key;
      }
    }
    return result || key;
  };

  useEffect(() => {
      localStorage.setItem('flowtask_filters', JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const identifier = firebaseUser.email || firebaseUser.phoneNumber || 'User';
        const displayName = firebaseUser.displayName || firebaseUser.phoneNumber || identifier.split('@')[0];
        let role: 'owner' | 'member' | 'master_admin' = 'owner';
        if (firebaseUser.email === 'sserdarb@gmail.com') role = 'master_admin';
        
        const appUser: User = {
          id: firebaseUser.uid,
          name: displayName,
          email: identifier,
          avatarUrl: firebaseUser.photoURL || `https://i.pravatar.cc/150?u=${firebaseUser.uid}`,
          mailSettings: [], 
          companyId: 'company-1', 
          role: role
        };
        
        const token = sessionStorage.getItem('google_access_token');
        if (token) {
             setGoogleAccessToken(token);
        }

        setCurrentUser(appUser);
        setShowLandingPage(false);
      } else {
        if (!originalUser) {
            setCurrentUser(null);
            setGoogleAccessToken(null);
        }
      }
      setIsLoadingAuth(false);
    });
    return () => unsubscribe();
  }, [originalUser]);

  useEffect(() => {
    if (!currentUser) return;
    const tasksQuery = query(collection(db, 'tasks'));
    const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
        const loadedTasks: Task[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
        setTasks(loadedTasks);
    });
    
    const usersQuery = query(collection(db, 'users'));
    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
        if (!snapshot.empty) {
            const loadedUsers: User[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
            const dbUser = loadedUsers.find(u => u.email === currentUser.email);
            if (dbUser) {
                 if (currentUser.email === 'sserdarb@gmail.com') dbUser.role = 'master_admin';
                 if (!dbUser.mailSettings) dbUser.mailSettings = [];
                 
                 const mailSettingsChanged = JSON.stringify(dbUser.mailSettings) !== JSON.stringify(currentUser.mailSettings);
                 
                 if (dbUser.companyId !== currentUser.companyId || dbUser.role !== currentUser.role || mailSettingsChanged) {
                     setCurrentUser(prev => prev ? { ...prev, ...dbUser } : null);
                     
                     const token = sessionStorage.getItem('google_access_token');
                     
                     // Helper to merge tokens
                     const updateTokens = (settings: ImapSmtpSettings[], sessionToken: string | null) => {
                         const newTokens: Record<string, string> = {};
                         settings.forEach(s => {
                             if (s.isGmailOauth) {
                                 if (sessionToken) newTokens[s.id] = sessionToken;
                             }
                             if (s.isMicrosoftAuth && s.accessToken) {
                                 newTokens[s.id] = s.accessToken;
                             }
                         });
                         setGmailTokens(prev => ({...prev, ...newTokens}));
                     };

                     if (token && (!dbUser.mailSettings || dbUser.mailSettings.length === 0)) {
                         const newSettings: ImapSmtpSettings = {
                             id: `mail-auto-${Date.now()}`,
                             accountName: 'Gmail',
                             username: dbUser.email,
                             imapServer: 'imap.gmail.com',
                             imapPort: 993,
                             smtpServer: 'smtp.gmail.com',
                             smtpPort: 465,
                             isGmailOauth: true,
                         };
                         const userRef = doc(db, 'users', dbUser.id.toString());
                         setDoc(userRef, { mailSettings: [newSettings] }, { merge: true });
                         updateTokens([newSettings], token);
                     } else if (dbUser.mailSettings) {
                         updateTokens(dbUser.mailSettings, token);
                     }
                 }
            }
            setUsers(loadedUsers);
        } else {
             setUsers([currentUser]); 
        }
    });

    const companiesQuery = query(collection(db, 'companies'));
    const unsubscribeCompanies = onSnapshot(companiesQuery, (snapshot) => {
        if (!snapshot.empty) {
            const loadedCompanies: Company[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Company));
            setCompanies(loadedCompanies);
        } else {
            setCompanies([]);
        }
    });

    return () => {
        unsubscribeTasks();
        unsubscribeUsers();
        unsubscribeCompanies();
    };
  }, [currentUser?.id]);

  useEffect(() => {
      if (!currentUser) return;
      const inboxQuery = query(collection(db, 'inbox_items')); 
      const unsubscribeInbox = onSnapshot(inboxQuery, (snapshot) => {
          const loadedItems: InboxItem[] = snapshot.docs.map(doc => {
              const data = doc.data();
              return {
                  id: doc.id,
                  ...data,
                  timestamp: data.timestamp ? data.timestamp.toDate() : new Date(),
              } as InboxItem;
          });
          
          if (currentUser.mailSettings && currentUser.mailSettings.length > 0) {
               const myAccountIds = currentUser.mailSettings.map(s => s.id);
               const myItems = loadedItems.filter(item => 
                   (item.accountId && myAccountIds.includes(item.accountId)) || 
                   (item.ownerId === currentUser.id) ||
                   (item.source !== 'email' && item.ownerId === currentUser.id)
               );
               setInboxItems(myItems);
          } else {
               const myItems = loadedItems.filter(item => item.ownerId === currentUser.id);
               setInboxItems(myItems);
          }
      });
      return () => unsubscribeInbox();
  }, [currentUser?.id, JSON.stringify(currentUser?.mailSettings)]); 

  useEffect(() => {
      if (!autoRefreshEnabled || !currentUser) return;
      const intervalId = setInterval(() => {
          handleRefreshData(true);
      }, 5 * 60 * 1000); 
      
      if (currentUser.mailSettings && currentUser.mailSettings.length > 0) {
          handleRefreshData(true);
      }
      return () => clearInterval(intervalId);
  }, [currentUser, autoRefreshEnabled, gmailTokens]); 

  const handleRefreshData = async (isAuto = false, overrideToken?: string) => {
      if (!isAuto) setIsRefreshing(true);
      
      try {
          if (currentUser?.mailSettings) {
              const promises = currentUser.mailSettings.map(async (account) => {
                  if (account.isGmailOauth) {
                      const accessToken = overrideToken || gmailTokens[account.id] || sessionStorage.getItem('google_access_token');
                      if (accessToken) {
                          try {
                              const messages = await fetchGmailMessages(accessToken, 15);
                              const newMessages = messages.filter(msg => !inboxItems.some(i => i.id === msg.id));
                              
                              if (newMessages.length > 0) {
                                  const detailsPromises = newMessages.map(msg => fetchGmailMessageDetails(accessToken, msg.id));
                                  const detailsList = await Promise.all(detailsPromises);
                                  
                                  const writes = detailsList.map(details => {
                                      const newItem = convertGmailToInboxItem(details, account.id, currentUser.id);
                                      const itemRef = doc(db, 'inbox_items', newItem.id.toString());
                                      return setDoc(itemRef, { ...newItem, timestamp: serverTimestamp() }, { merge: true });
                                  });
                                  await Promise.all(writes);
                              }
                              setNeedsGmailReconnect(false);
                          } catch (err: any) {
                              if (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN") {
                                  if (!overrideToken) setNeedsGmailReconnect(true);
                              }
                          }
                      } else {
                          setNeedsGmailReconnect(true);
                      }
                  } 
                  else if (account.isMicrosoftAuth) {
                      const accessToken = overrideToken || gmailTokens[account.id];
                      if (accessToken) {
                          try {
                              const messages = await fetchMicrosoftMessages(accessToken, 15);
                              const newMessages = messages.filter(msg => !inboxItems.some(i => i.id === msg.id));
                              
                              if (newMessages.length > 0) {
                                  const writes = newMessages.map(msg => {
                                      const newItem = convertMicrosoftToInboxItem(msg, account.id, currentUser.id);
                                      const itemRef = doc(db, 'inbox_items', newItem.id.toString());
                                      return setDoc(itemRef, { ...newItem, timestamp: serverTimestamp() }, { merge: true });
                                  });
                                  await Promise.all(writes);
                              }
                          } catch (err: any) {
                              console.error("Microsoft fetch error", err);
                          }
                      }
                  }
              });
              await Promise.all(promises);
          }
          if (!isAuto) {
              addNotification(t('notifications.dataRefreshed'), 'integration', null);
          }
      } catch (e) {
          console.error("Refresh failed", e);
      } finally {
          if (!isAuto) setIsRefreshing(false);
      }
  };

  const handleGmailReconnect = async () => {
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/gmail.readonly');
      provider.setCustomParameters({ prompt: 'select_account' });
      try {
          const result = await signInWithPopup(auth, provider);
          const credential = GoogleAuthProvider.credentialFromResult(result);
          const token = credential?.accessToken;
          if (token) {
              sessionStorage.setItem('google_access_token', token);
              if (currentUser?.mailSettings) {
                  const newTokens = { ...gmailTokens };
                  currentUser.mailSettings.forEach(acc => {
                      if (acc.isGmailOauth) newTokens[acc.id] = token;
                  });
                  setGmailTokens(newTokens);
              }
              setNeedsGmailReconnect(false);
              handleRefreshData(false, token);
          }
      } catch (e) {
          console.error("Reconnect failed", e);
          alert("Connection failed.");
      }
  };

  const currentCompany = useMemo(() => {
      return companies.find(c => c.id === currentUser?.companyId);
  }, [companies, currentUser]);

  useEffect(() => {
      if (currentCompany && currentCompany.themeColor) {
          document.documentElement.style.setProperty('--color-primary', currentCompany.themeColor);
          const styleId = 'dynamic-theme-style';
          let styleTag = document.getElementById(styleId);
          if (!styleTag) {
              styleTag = document.createElement('style');
              styleTag.id = styleId;
              document.head.appendChild(styleTag);
          }
          styleTag.innerHTML = `
            .bg-primary { background-color: ${currentCompany.themeColor} !important; }
            .text-primary { color: ${currentCompany.themeColor} !important; }
            .border-primary { border-color: ${currentCompany.themeColor} !important; }
            .ring-primary { --tw-ring-color: ${currentCompany.themeColor} !important; }
            .focus\\:ring-primary:focus { --tw-ring-color: ${currentCompany.themeColor} !important; }
          `;
      }
  }, [currentCompany]);

  const addHistoryEvent = (taskId: Id, action: HistoryAction, details: string) => {
      if (!currentUser) return;
      setTaskHistory(prev => [{
          id: `hist-${Date.now()}`,
          taskId,
          userId: currentUser.id,
          action,
          details,
          timestamp: new Date(),
      }, ...prev]);
  };

  const addNotification = (message: string, type: NotificationType, taskId: Id | null) => {
    setNotifications(prev => [{
      id: `notif-${Date.now()}`,
      message,
      type,
      taskId,
      read: false,
      timestamp: new Date(),
    }, ...prev]);
  };

  const markNotificationAsRead = (id: Id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 10 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const type = active.data.current?.type;
    if (type === 'Task') setActiveTask(active.data.current?.task);
    else if (type === 'InboxItem') setActiveInboxItem(active.data.current?.item);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;

    const isActiveTask = active.data.current?.type === 'Task';
    const isOverTask = over.data.current?.type === 'Task';
    
    if (isActiveTask && isOverTask) {
      setTasks((tasks) => {
        const oldIndex = tasks.findIndex((t) => t.id === active.id);
        const newIndex = tasks.findIndex((t) => t.id === over.id);
        if (tasks[oldIndex].columnId !== tasks[newIndex].columnId) {
             tasks[oldIndex].columnId = tasks[newIndex].columnId;
        }
        return arrayMove(tasks, oldIndex, newIndex);
      });
    }
    
    const isOverColumn = over.data.current?.type === 'Column';
    if (isActiveTask && isOverColumn) {
        setTasks((tasks) => {
            const activeTaskIndex = tasks.findIndex(t => t.id === active.id);
            tasks[activeTaskIndex].columnId = over.id as ColumnId;
            return arrayMove(tasks, activeTaskIndex, activeTaskIndex);
        });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    setActiveInboxItem(null);

    if (!over) return;

    const activeType = active.data.current?.type;
    if (activeType === 'InboxItem') {
        const overType = over.data.current?.type;
        const targetColumnId = (overType === 'Column' ? over.id : over.data.current?.task?.columnId) as ColumnId;
        if (targetColumnId && ['todo', 'inprogress', 'done'].includes(targetColumnId)) {
            const item = active.data.current?.item as InboxItem;
            handleConvertInboxToTask(item, targetColumnId);
        }
        return;
    }

    if (active.id !== over.id) {
        const task = active.data.current?.task as Task;
        const newColumnId = (over.data.current?.type === 'Column' ? over.id : over.data.current?.task?.columnId) as ColumnId;
        await handleMoveTask(task.id, newColumnId);
    }
  };

  const handleMoveTask = async (taskId: Id, newColumnId: ColumnId) => {
      const task = tasks.find(t => t.id === taskId);
      if (!task || task.columnId === newColumnId) return;

      await updateDoc(doc(db, 'tasks', taskId.toString()), { columnId: newColumnId });
      const colTitle = columns.get(newColumnId)?.title || newColumnId;
      addNotification(t('notifications.taskMoved').replace('{taskTitle}', task.title).replace('{columnTitle}', colTitle), 'status_change', task.id);
      addHistoryEvent(task.id, 'move', t('history.moved').replace('{from}', task.columnId).replace('{to}', newColumnId));
      
      if (newColumnId === 'done') {
          const assignee = users.find(u => u.id === task.assigneeId);
          if (task.originalSender || (assignee && assignee.email)) setPreviewEmailTask(task);
      }
  };

  const handleConvertInboxToTask = async (item: InboxItem, targetColumnId: ColumnId = 'todo') => {
      const taskTitle = `${item.source === 'whatsapp' ? 'WhatsApp: ' : item.source === 'messenger' ? 'Messenger: ' : 'Email: '}${item.title}`;
      const newTask: Task = {
          id: `task-${Date.now()}`,
          columnId: targetColumnId,
          title: taskTitle,
          content: item.content,
          assigneeId: null,
          estimatedHours: 0,
          loggedHours: 0,
          dueDate: null,
          fileName: item.attachments && item.attachments.length > 0 ? item.attachments[0].name : undefined,
          subtasks: [],
          originalSender: item.sender,
          source: item.source,
          watchers: []
      };
      await addDoc(collection(db, 'tasks'), newTask);
      await deleteDoc(doc(db, 'inbox_items', item.id.toString()));
      addNotification(t('notifications.taskCreatedFromEmail').replace('{taskTitle}', taskTitle), 'assignment', newTask.id);
      addHistoryEvent(newTask.id, 'create', t('history.createdFromEmail').replace('{sender}', item.sender));
  };

  const handleUpdateTask = async (updatedTask: Task) => {
      setTasks((tasks) => tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
      try {
          const { id, ...data } = updatedTask;
          await updateDoc(doc(db, 'tasks', id.toString()), data as any);
      } catch (e) {
          console.error("Error updating task", e);
      }
  };

  const handleAddTask = async (taskData: { title: string, content: string, assigneeId: Id | null, fileName?: string, sourceInboxItemId?: string }) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      columnId: 'todo',
      title: taskData.title,
      content: taskData.content,
      assigneeId: taskData.assigneeId,
      estimatedHours: 0,
      loggedHours: 0,
      dueDate: null,
      fileName: taskData.fileName,
      subtasks: [],
      watchers: []
    };
    if (taskData.sourceInboxItemId) {
        const item = inboxItems.find(i => i.id === taskData.sourceInboxItemId);
        if (item) {
            newTask.originalSender = item.sender;
            newTask.source = item.source;
            await deleteDoc(doc(db, 'inbox_items', item.id.toString()));
        }
    }
    await addDoc(collection(db, 'tasks'), newTask);
    addHistoryEvent(newTask.id, 'create', 'Task created manually.');
    if(newTask.assigneeId) {
        addNotification(`New task assigned: ${newTask.title}`, 'assignment', newTask.id);
    }
  };

  const handleDeleteTask = async (taskId: Id) => {
      await deleteDoc(doc(db, 'tasks', taskId.toString()));
      setTasks(tasks.filter(t => t.id !== taskId));
      addNotification('Task deleted', 'status_change', null);
  };

  const handleArchiveTask = async (taskId: Id) => {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
          await updateDoc(doc(db, 'tasks', taskId.toString()), { isArchived: true });
          setTasks(tasks.filter(t => t.id !== taskId));
          addNotification('Task archived', 'status_change', taskId);
      }
  };

  const handleUnarchiveTask = async (taskId: Id) => {
      await updateDoc(doc(db, 'tasks', taskId.toString()), { isArchived: false });
      addNotification('Task restored', 'status_change', taskId);
  };

  const handleEnhanceTask = async (title: string, description: string): Promise<string> => {
      try {
          const ai = geminiIstemcisi();
          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: `Enhance this task description to be more professional and clear. Return ONLY the enhanced text. Title: ${title}\nDescription: ${description}`,
          });
          return response.text || description;
      } catch (error) {
          return description;
      }
  };

  const handleTaskContextMenu = (e: React.MouseEvent, taskId: Id, task: Task) => {
      e.preventDefault();
      setContextMenu({ isOpen: true, x: e.clientX, y: e.clientY, type: 'task', targetId: taskId, data: task });
  };

  const handleInboxItemContextMenu = (e: React.MouseEvent, itemId: Id, item: InboxItem) => {
      e.preventDefault();
      setContextMenu({ isOpen: true, x: e.clientX, y: e.clientY, type: 'inboxItem', targetId: itemId, data: item });
  };

  const handleInboxItemDelete = async (itemId: Id) => {
      await deleteDoc(doc(db, 'inbox_items', itemId.toString()));
      setContextMenu(prev => ({ ...prev, isOpen: false }));
  };

  const handleSaveMailSettings = async (settings: ImapSmtpSettings[]) => {
      if (!currentUser) return;
      const safeSettings = settings.map(s => {
          const { accessToken, ...rest } = s; 
          return rest;
      });
      try {
          const userRef = doc(db, 'users', currentUser.id.toString());
          await setDoc(userRef, { mailSettings: safeSettings }, { merge: true });
          const newGmailSetting = settings.find(s => s.isGmailOauth && s.accessToken);
          if (newGmailSetting?.accessToken) {
              setGmailTokens(prev => ({...prev, [newGmailSetting.id]: newGmailSetting.accessToken!}));
              handleRefreshData(false, newGmailSetting.accessToken);
          } 
      } catch (e) {
          console.error("Failed to save mail settings", e);
      }
  };

  if (isLoadingAuth) return <div className="flex h-screen items-center justify-center bg-background"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  if (!currentUser) {
      if (authInitialMode === 'register') {
          return <Login onLogin={async () => {}} onRegister={async (user) => {
              const cred = await createUserWithEmailAndPassword(auth, user.email, user.password || 'password');
              await updateProfile(cred.user, { displayName: user.name });
              await setDoc(doc(db, 'users', cred.user.uid), {
                  name: user.name, email: user.email, avatarUrl: user.avatarUrl, mailSettings: [], companyId: 'company-1', role: 'member'
              });
          }} users={users} t={t} initialMode="register" onBack={() => { setShowLandingPage(true); setAuthInitialMode('login'); }} />;
      }
      if (showLandingPage) {
          return <LandingPage onLogin={() => { setShowLandingPage(false); setAuthInitialMode('login'); }} onRegister={() => { setShowLandingPage(false); setAuthInitialMode('register'); }} onDemoLogin={() => {}} t={t} language={language} setLanguage={setLanguage} />;
      }
      return <Login onLogin={async (user) => { await signInWithEmailAndPassword(auth, user.email, user.password || ''); }} onRegister={async () => {}} users={users} t={t} onBack={() => setShowLandingPage(true)} />;
  }

  const activeTasks = tasks.filter(t => !t.isArchived);
  const archivedTasks = tasks.filter(t => t.isArchived);

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
      <div className="flex flex-col md:flex-row h-screen bg-background text-on-surface overflow-hidden font-sans">
        <Sidebar 
            inboxItems={inboxItems} filters={filters} users={users} addFilter={(f) => setFilters([...filters, f])} removeFilter={(id) => setFilters(filters.filter(f => f.id !== id))}
            onOpenMailSettings={() => setIsMailSettingsModalOpen(true)} mailSettings={currentUser.mailSettings} onAddTask={handleAddTask} onUpdateTask={handleUpdateTask}
            onEnhanceTask={handleEnhanceTask} currentView={currentView} setCurrentView={setCurrentView} editingTask={editingTask} onSetEditingTask={setEditingTask}
            isApifyConnected={integrations.apifyConnected} onApifyAnalysis={() => {}} t={t} currentUser={currentUser} currentCompany={currentCompany}
            onOpenCompanySettings={() => setIsCompanySettingsModalOpen(true)} onInboxItemContextMenu={handleInboxItemContextMenu} onViewInboxItem={setViewingInboxItem}
        />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
            <Header user={currentUser} onLogout={() => signOut(auth)} notifications={notifications} onMarkAsRead={markNotificationAsRead} onMarkAllAsRead={markAllNotificationsAsRead}
                currentView={currentView} t={t} language={language} setLanguage={setLanguage} onRefresh={() => handleRefreshData()} isRefreshing={isRefreshing}
                autoRefreshEnabled={autoRefreshEnabled} onToggleAutoRefresh={() => setAutoRefreshEnabled(!autoRefreshEnabled)} />
            <div className="flex-1 overflow-hidden relative flex flex-col">
                {currentView === 'kanban' && (
                    <KanbanBoard columns={columns} tasks={activeTasks} users={users} currentUser={currentUser} updateTask={handleUpdateTask}
                        onViewHistory={(taskId) => setViewingHistoryForTask(tasks.find(t => t.id === taskId) || null)}
                        onOpenNewTaskModal={() => setIsNewTaskModalOpen(true)} deleteTask={handleDeleteTask} archiveTask={handleArchiveTask}
                        onSendCompletionEmail={(task) => setPreviewEmailTask(task)} onSetEditingTask={setEditingTask}
                        onAddTaskToCalendar={(task) => { if (!integrations.googleCalendarConnected) setIsGoogleAuthModalOpen(true); else alert(`Added "${task.title}" to Google Calendar`); }}
                        t={t} onTaskContextMenu={handleTaskContextMenu} onTaskClick={setSelectedTaskForDetail}
                        onToggleWatch={(task) => {
                            const watchers = task.watchers || [];
                            const updated = watchers.includes(currentUser.id) ? watchers.filter(id => id !== currentUser.id) : [...watchers, currentUser.id];
                            handleUpdateTask({ ...task, watchers: updated });
                        }} />
                )}
                {currentView === 'calendar' && <CalendarView tasks={activeTasks} users={users} columns={columns} updateTask={handleUpdateTask} t={t} currentUser={currentUser} language={language} deleteTask={handleDeleteTask} />}
                {currentView === 'archived' && <ArchivedTasksView tasks={archivedTasks} users={users} onUnarchive={handleUnarchiveTask} t={t} />}
                {currentView === 'meetings' && <MeetingsView meetings={[]} t={t} />}
                {currentView === 'integrations' && (
                    <IntegrationsView t={t} integrations={integrations} onConnect={(key, status) => setIntegrations({ ...integrations, [key]: status })} currentUser={currentUser} onImportFromGoogle={() => handleRefreshData()} onExportToGoogle={() => alert("Exported")} />
                )}
                {currentView === 'admin' && (
                    <AdminView companies={companies} users={users} onAddCompany={async (name, ownerId) => { await addDoc(collection(db, 'companies'), { name, ownerId, themeColor: '#4f46e5' }); }}
                        onUpdateCompany={async (company) => { await updateDoc(doc(db, 'companies', company.id.toString()), { ...company }); }}
                        onAddUser={async () => {}} onUpdateUserRole={async (userId, role) => { await updateDoc(doc(db, 'users', userId.toString()), { role }); }}
                        onImpersonate={(user) => { setOriginalUser(currentUser); setCurrentUser(user); }} t={t} />
                )}
                {currentView === 'chat' && <ChatView currentUser={currentUser} companyId={currentUser.companyId} t={t} onConvertToTask={(content) => { setNewTaskInitialData({ title: content.substring(0, 50) + '...', content }); setIsNewTaskModalOpen(true); }} />}
                {currentView === 'files' && <FileRepositoryView accessToken={googleAccessToken} t={t} onConnect={() => setIsGoogleAuthModalOpen(true)} />}
                {currentView === 'email' && <EmailView items={inboxItems} accounts={currentUser.mailSettings} onConvertToTask={handleConvertInboxToTask} onDelete={handleInboxItemDelete} onRefresh={() => handleRefreshData()} onOpenSettings={() => setIsMailSettingsModalOpen(true)} t={t} needsReconnect={needsGmailReconnect} onReconnect={handleGmailReconnect} />}
            </div>
        </div>
      </div>

      <DragOverlay>
        {activeTask ? <KanbanTask task={activeTask} users={users} currentUser={currentUser} t={t} isOverlay /> : null}
        {activeInboxItem ? <DraggableInboxItem item={activeInboxItem} isOverlay /> : null}
      </DragOverlay>

      {isNewTaskModalOpen && <NewTaskModal users={users} currentUser={currentUser} onClose={() => { setIsNewTaskModalOpen(false); setNewTaskInitialData(undefined); }} onAddTask={handleAddTask} t={t} initialData={newTaskInitialData} />}
      {isMailSettingsModalOpen && <MailSettingsModal onClose={() => setIsMailSettingsModalOpen(false)} onSave={handleSaveMailSettings} currentSettings={currentUser.mailSettings} currentUser={currentUser} t={t} />}
      {isCompanySettingsModalOpen && currentCompany && <CompanySettingsModal company={currentCompany} onClose={() => setIsCompanySettingsModalOpen(false)} onUpdate={async (updated) => { await updateDoc(doc(db, 'companies', updated.id.toString()), { ...updated }); setIsCompanySettingsModalOpen(false); }} t={t} />}
      {viewingHistoryForTask && <TaskHistoryModal task={viewingHistoryForTask} history={taskHistory} users={users} onClose={() => setViewingHistoryForTask(null)} t={t} />}
      {selectedTaskForDetail && <TaskDetailModal task={selectedTaskForDetail} users={users} columns={columns} currentUser={currentUser} onClose={() => setSelectedTaskForDetail(null)} updateTask={handleUpdateTask} t={t} onSendStatusEmail={(task) => addNotification(t('notifications.statusEmailSent').replace('{taskTitle}', task.title), 'status_change', task.id)} history={taskHistory} onToggleWatch={() => { const watchers = selectedTaskForDetail.watchers || []; const updated = watchers.includes(currentUser.id) ? watchers.filter(id => id !== currentUser.id) : [...watchers, currentUser.id]; handleUpdateTask({ ...selectedTaskForDetail, watchers: updated }); }} language={language} deleteTask={handleDeleteTask} />}
      {isGoogleAuthModalOpen && <GoogleAuthModal user={currentUser} onClose={() => setIsGoogleAuthModalOpen(false)} onSuccess={() => setIsGoogleAuthModalOpen(false)} t={t} />}
      {viewingInboxItem && <InboxItemDetailModal item={viewingInboxItem} onClose={() => setViewingInboxItem(null)} onConvertToTask={() => { handleConvertInboxToTask(viewingInboxItem); setViewingInboxItem(null); }} onDelete={() => { handleInboxItemDelete(viewingInboxItem.id); setViewingInboxItem(null); }} t={t} language={language} />}
      {previewEmailTask && <EmailPreviewModal to={previewEmailTask.originalSender || (users.find(u => u.id === previewEmailTask.assigneeId)?.email || '')} initialSubject={t('emailPreview.defaultSubject') + `: ${previewEmailTask.title}`} initialBody={t('emailPreview.defaultBody')} onClose={() => setPreviewEmailTask(null)} onSend={(subject, body, to) => { setPreviewEmailTask(null); addNotification(t('notifications.statusEmailSent').replace('{taskTitle}', previewEmailTask.title), 'status_change', previewEmailTask.id); }} t={t} isRecipientEditable={true} />}

      {contextMenu.isOpen && (
        <ContextMenu x={contextMenu.x} y={contextMenu.y} onClose={() => setContextMenu(prev => ({ ...prev, isOpen: false }))}>
            {contextMenu.type === 'inboxItem' && (
                <>
                    <ContextMenuItem label={t('chat.convertToTask')} icon={<SparklesIcon width={16} height={16} />} onClick={() => { if (contextMenu.data) handleConvertInboxToTask(contextMenu.data); setContextMenu(prev => ({ ...prev, isOpen: false })); }} />
                    <ContextMenuItem label={t('common.delete')} icon={<TrashIcon width={16} height={16} />} danger onClick={() => handleInboxItemDelete(contextMenu.targetId)} />
                </>
            )}
            {contextMenu.type === 'task' && (
                <>
                    <ContextMenuItem label={t('common.edit')} icon={<LayoutGridIcon width={16} height={16} />} onClick={() => { setSelectedTaskForDetail(contextMenu.data); setContextMenu(prev => ({ ...prev, isOpen: false })); }} />
                    <div className="h-px bg-slate-100 my-1" />
                    <ContextMenuItem label={t('kanban.todo')} onClick={() => { handleMoveTask(contextMenu.targetId, 'todo'); setContextMenu(prev => ({ ...prev, isOpen: false })); }} disabled={contextMenu.data?.columnId === 'todo'} />
                    <ContextMenuItem label={t('kanban.inprogress')} onClick={() => { handleMoveTask(contextMenu.targetId, 'inprogress'); setContextMenu(prev => ({ ...prev, isOpen: false })); }} disabled={contextMenu.data?.columnId === 'inprogress'} />
                    <ContextMenuItem label={t('kanban.done')} onClick={() => { handleMoveTask(contextMenu.targetId, 'done'); setContextMenu(prev => ({ ...prev, isOpen: false })); }} disabled={contextMenu.data?.columnId === 'done'} />
                    <div className="h-px bg-slate-100 my-1" />
                    <ContextMenuItem label={t('common.archive')} icon={<ArchiveIcon />} onClick={() => { handleArchiveTask(contextMenu.targetId); setContextMenu(prev => ({ ...prev, isOpen: false })); }} />
                    <ContextMenuItem label={t('common.delete')} icon={<TrashIcon width={16} height={16} />} danger onClick={() => { handleDeleteTask(contextMenu.targetId); setContextMenu(prev => ({ ...prev, isOpen: false })); }} />
                </>
            )}
        </ContextMenu>
      )}
    </DndContext>
  );
};

export default App;




import React, { useState } from 'react';
import { GoogleCalendarIcon } from './icons/GoogleCalendarIcon';
import { HubspotIcon } from './icons/HubspotIcon';
import { ZapierIcon } from './icons/ZapierIcon';
import { ApifyIcon } from './icons/ApifyIcon';
import { SalesforceIcon } from './icons/SalesforceIcon';
import { ZohoIcon } from './icons/ZohoIcon';
import { PipedriveIcon } from './icons/PipedriveIcon';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { MessengerIcon } from './icons/MessengerIcon';
import { MicrosoftTeamsIcon } from './icons/MicrosoftTeamsIcon';
import { RefreshIcon } from './icons/RefreshIcon';
import { CogIcon } from './icons/CogIcon';
import { SlackIcon } from './icons/SlackIcon';
import { TrelloIcon } from './icons/TrelloIcon';
import { GitHubIcon } from './icons/GitHubIcon';
import { DropboxIcon } from './icons/DropboxIcon';
import { GoogleAuthModal } from './GoogleAuthModal';
import type { Integrations, User } from '../types';

interface IntegrationsViewProps {
  t: (key: string) => string;
  integrations: Integrations;
  onConnect: (integration: keyof Integrations, status: boolean) => void;
  currentUser: User;
  onImportFromGoogle: () => void;
  onExportToGoogle: () => void;
}

interface ConfigField {
    key: string;
    labelKey: string;
    type: 'text' | 'password' | 'url';
    placeholder?: string;
}

interface IntegrationCardProps {
  icon: React.ReactNode;
  name: string;
  description: string;
  t: (key: string) => string;
  isConnected: boolean;
  onToggleConnection: () => void;
  children?: React.ReactNode;
  mockConnectionCheck?: () => Promise<void>;
  configFields?: ConfigField[];
}

const IntegrationCard: React.FC<IntegrationCardProps> = ({ icon, name, description, t, isConnected, onToggleConnection, children, mockConnectionCheck, configFields }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isConfiguring, setIsConfiguring] = useState(false);
    const [configValues, setConfigValues] = useState<Record<string, string>>({});

    const handleConnectClick = () => {
        if (isConnected) {
            // Disconnect logic
            handleToggle();
        } else {
            // Connect logic
            if (configFields && configFields.length > 0) {
                setIsConfiguring(true);
            } else {
                handleToggle();
            }
        }
    };

    const handleToggle = async () => {
        setError(null);
        setIsLoading(true);

        if (isConnected) {
             // Disconnecting
             setTimeout(() => {
                onToggleConnection();
                setIsLoading(false);
                setIsConfiguring(false);
             }, 500);
             return;
        }

        // Connecting
        try {
            if (mockConnectionCheck) {
                await mockConnectionCheck();
            } else {
                await new Promise(resolve => setTimeout(resolve, 1500));
            }
            onToggleConnection();
            setIsConfiguring(false);
        } catch (err: any) {
            setError(err.message || 'Connection failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleConfigSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Basic validation
        const missing = configFields?.filter(f => !configValues[f.key]);
        if (missing && missing.length > 0) {
            setError(t('integrations.missingFields'));
            return;
        }
        handleToggle();
    };

    return (
        <div className="bg-surface p-6 rounded-lg shadow-md border border-slate-200 flex flex-col transition-all duration-300">
            <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-slate-100 rounded-lg overflow-hidden">
                    {icon}
                </div>
                <div>
                    <h3 className="text-lg font-bold text-on-surface">{name}</h3>
                    <p className="text-sm text-muted mt-1">{description}</p>
                </div>
            </div>
            
            {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-xs text-red-600 animate-fadeIn">
                    {error}
                </div>
            )}

            {isConfiguring && !isConnected ? (
                <form onSubmit={handleConfigSubmit} className="mt-4 pt-4 border-t border-slate-100 space-y-3 bg-slate-50 p-3 rounded-md animate-fadeIn">
                    {configFields?.map(field => (
                        <div key={field.key}>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">{t(`integrations.${field.labelKey}`)}</label>
                            <input 
                                type={field.type}
                                value={configValues[field.key] || ''}
                                onChange={e => setConfigValues({...configValues, [field.key]: e.target.value})}
                                className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-primary focus:border-primary"
                                placeholder={field.placeholder}
                            />
                        </div>
                    ))}
                    <div className="flex justify-end space-x-2 mt-3">
                        <button 
                            type="button" 
                            onClick={() => { setIsConfiguring(false); setError(null); }}
                            className="px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded"
                        >
                            {t('common.cancel')}
                        </button>
                        <button 
                            type="submit"
                            disabled={isLoading}
                            className="px-3 py-1 text-xs font-medium bg-primary text-white hover:bg-indigo-700 rounded flex items-center"
                        >
                            {isLoading && <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></div>}
                            {t('integrations.saveAndConnect')}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end items-center">
                    {isConnected && (
                        <div className="flex items-center mr-4 text-sm font-medium text-green-600">
                             <span>{t('integrations.connected')}</span>
                             {configFields && (
                                 <button 
                                    onClick={() => setIsConfiguring(true)}
                                    className="ml-2 text-slate-400 hover:text-primary transition-colors"
                                    title={t('integrations.settings')}
                                 >
                                     <CogIcon width={16} height={16} />
                                 </button>
                             )}
                        </div>
                    )}
                    
                    {!isConfiguring && (
                        <button
                            onClick={handleConnectClick}
                            disabled={isLoading}
                            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors disabled:opacity-50 flex items-center space-x-2
                                ${isConnected 
                                    ? 'bg-red-50 text-red-700 hover:bg-red-100' 
                                    : 'bg-primary text-white hover:bg-indigo-700'
                                }`}
                        >
                            {isLoading && <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>}
                            <span>{isLoading ? t('integrations.connecting') : isConnected ? t('integrations.disconnect') : t('integrations.connect')}</span>
                        </button>
                    )}
                </div>
            )}
            
            {/* Show Settings Form even if connected when gear is clicked */}
            {isConfiguring && isConnected && (
                 <div className="mt-4 pt-4 border-t border-slate-100 space-y-3 bg-slate-50 p-3 rounded-md animate-fadeIn">
                     <h4 className="text-xs font-bold text-slate-700 uppercase mb-2">{t('integrations.settings')}</h4>
                    {configFields?.map(field => (
                        <div key={field.key}>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">{t(`integrations.${field.labelKey}`)}</label>
                            <input 
                                type={field.type}
                                value={configValues[field.key] || ''}
                                onChange={e => setConfigValues({...configValues, [field.key]: e.target.value})}
                                className="w-full p-2 text-sm border border-slate-300 rounded focus:ring-2 focus:ring-primary focus:border-primary"
                            />
                        </div>
                    ))}
                    <div className="flex justify-end space-x-2 mt-3">
                        <button 
                            type="button" 
                            onClick={() => setIsConfiguring(false)}
                            className="px-3 py-1 text-xs font-medium bg-primary text-white hover:bg-indigo-700 rounded"
                        >
                            {t('common.save')}
                        </button>
                    </div>
                 </div>
            )}


            {isConnected && children && !isConfiguring && (
                <div className="mt-4 pt-4 border-t border-slate-100 animate-fadeIn">
                    {children}
                </div>
            )}
        </div>
    );
};


export const IntegrationsView: React.FC<IntegrationsViewProps> = ({ t, integrations, onConnect, currentUser, onImportFromGoogle, onExportToGoogle }) => {
    const [isGoogleAuthModalOpen, setIsGoogleAuthModalOpen] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);

    const handleGoogleConnect = () => {
        if (integrations.googleCalendarConnected) {
            onConnect('googleCalendarConnected', false);
        } else {
            setIsGoogleAuthModalOpen(true);
        }
    };
    
    const handleGoogleAuthSuccess = () => {
        onConnect('googleCalendarConnected', true);
        setIsGoogleAuthModalOpen(false);
    };

    const handleImportClick = async () => {
        setIsSyncing(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        onImportFromGoogle();
        setIsSyncing(false);
    }

    const handleExportClick = async () => {
        setIsSyncing(true);
        await new Promise(resolve => setTimeout(resolve, 1000));
        onExportToGoogle();
        setIsSyncing(false);
    }
    
    const simulateConnection = async (type: string) => {
        await new Promise(resolve => setTimeout(resolve, 1500));
        const shouldFail = Math.random() < 0.2; 
        
        if (type === 'salesforce' && shouldFail) throw new Error(t('integrations.errorApiKey'));
        if (type === 'zapier' && shouldFail) throw new Error(t('integrations.errorNetwork'));
        if (type === 'whatsapp' && shouldFail) throw new Error(t('integrations.errorAccount'));
    };

    return (
    <>
      <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <IntegrationCard 
                  icon={<GoogleCalendarIcon />}
                  name="Google Calendar"
                  description={t('integrations.googleCalendarDesc')}
                  t={t}
                  isConnected={integrations.googleCalendarConnected}
                  onToggleConnection={handleGoogleConnect}
              >
                  <div className="flex space-x-2">
                       <button 
                          onClick={handleImportClick}
                          disabled={isSyncing}
                          className="flex-1 flex items-center justify-center space-x-2 bg-slate-100 text-slate-700 py-2 rounded hover:bg-slate-200 text-sm font-medium transition-colors"
                       >
                           <RefreshIcon />
                           <span>{t('integrations.importEvents')}</span>
                       </button>
                       <button 
                          onClick={handleExportClick}
                          disabled={isSyncing}
                          className="flex-1 flex items-center justify-center space-x-2 bg-slate-100 text-slate-700 py-2 rounded hover:bg-slate-200 text-sm font-medium transition-colors"
                       >
                           <RefreshIcon />
                           <span>{t('integrations.exportTasks')}</span>
                       </button>
                  </div>
              </IntegrationCard>

              <IntegrationCard 
                  icon={<SlackIcon />}
                  name="Slack"
                  description={t('integrations.slackDesc')}
                  t={t}
                  isConnected={integrations.slackConnected}
                  onToggleConnection={() => onConnect('slackConnected', !integrations.slackConnected)}
                  mockConnectionCheck={() => simulateConnection('slack')}
                  configFields={[
                      { key: 'webhookUrl', labelKey: 'webhookUrl', type: 'url', placeholder: 'https://hooks.slack.com/...' }
                  ]}
              />

              <IntegrationCard 
                  icon={<TrelloIcon />}
                  name="Trello"
                  description={t('integrations.trelloDesc')}
                  t={t}
                  isConnected={integrations.trelloConnected}
                  onToggleConnection={() => onConnect('trelloConnected', !integrations.trelloConnected)}
                  mockConnectionCheck={() => simulateConnection('trello')}
                  configFields={[
                      { key: 'apiKey', labelKey: 'apiKey', type: 'password' },
                      { key: 'token', labelKey: 'apiToken', type: 'password' }
                  ]}
              />

              <IntegrationCard 
                  icon={<MicrosoftTeamsIcon />}
                  name="Microsoft Teams"
                  description={t('integrations.teamsDesc')}
                  t={t}
                  isConnected={integrations.microsoftTeamsConnected}
                  onToggleConnection={() => onConnect('microsoftTeamsConnected', !integrations.microsoftTeamsConnected)}
                  mockConnectionCheck={() => simulateConnection('teams')}
              />

              <IntegrationCard 
                  icon={<GitHubIcon />}
                  name="GitHub"
                  description={t('integrations.githubDesc')}
                  t={t}
                  isConnected={integrations.githubConnected}
                  onToggleConnection={() => onConnect('githubConnected', !integrations.githubConnected)}
                  mockConnectionCheck={() => simulateConnection('github')}
                  configFields={[
                      { key: 'accessToken', labelKey: 'accessToken', type: 'password' }
                  ]}
              />

              <IntegrationCard 
                  icon={<DropboxIcon />}
                  name="Dropbox"
                  description={t('integrations.dropboxDesc')}
                  t={t}
                  isConnected={integrations.dropboxConnected}
                  onToggleConnection={() => onConnect('dropboxConnected', !integrations.dropboxConnected)}
                  mockConnectionCheck={() => simulateConnection('dropbox')}
              />

              <IntegrationCard 
                  icon={<WhatsAppIcon />}
                  name="WhatsApp Business"
                  description={t('integrations.whatsappDesc')}
                  t={t}
                  isConnected={integrations.whatsappConnected}
                  onToggleConnection={() => onConnect('whatsappConnected', !integrations.whatsappConnected)}
                  mockConnectionCheck={() => simulateConnection('whatsapp')}
                  configFields={[
                      { key: 'phoneId', labelKey: 'phoneNumberId', type: 'text' },
                      { key: 'accessToken', labelKey: 'accessToken', type: 'password' }
                  ]}
              />

              <IntegrationCard 
                  icon={<MessengerIcon />}
                  name="Facebook Messenger"
                  description={t('integrations.messengerDesc')}
                  t={t}
                  isConnected={integrations.messengerConnected}
                  onToggleConnection={() => onConnect('messengerConnected', !integrations.messengerConnected)}
                  mockConnectionCheck={() => simulateConnection('messenger')}
                  configFields={[
                      { key: 'pageId', labelKey: 'pageId', type: 'text' },
                      { key: 'pageAccessToken', labelKey: 'pageAccessToken', type: 'password' }
                  ]}
              />

              <IntegrationCard 
                  icon={<SalesforceIcon />}
                  name="Salesforce"
                  description={t('integrations.salesforceDesc')}
                  t={t}
                  isConnected={integrations.salesforceConnected}
                  onToggleConnection={() => onConnect('salesforceConnected', !integrations.salesforceConnected)}
                  mockConnectionCheck={() => simulateConnection('salesforce')}
                  configFields={[
                      { key: 'instanceUrl', labelKey: 'instanceUrl', type: 'url', placeholder: 'https://your-instance.salesforce.com' },
                      { key: 'apiKey', labelKey: 'apiKey', type: 'password' }
                  ]}
              />

              <IntegrationCard 
                  icon={<HubspotIcon />}
                  name="Hubspot"
                  description={t('integrations.hubspotDesc')}
                  t={t}
                  isConnected={integrations.hubspotConnected}
                  onToggleConnection={() => onConnect('hubspotConnected', !integrations.hubspotConnected)}
                  mockConnectionCheck={() => simulateConnection('hubspot')}
                  configFields={[
                      { key: 'apiKey', labelKey: 'apiKey', type: 'password' }
                  ]}
              />

               <IntegrationCard 
                  icon={<ZohoIcon />}
                  name="Zoho CRM"
                  description={t('integrations.zohoDesc')}
                  t={t}
                  isConnected={integrations.zohoConnected}
                  onToggleConnection={() => onConnect('zohoConnected', !integrations.zohoConnected)}
                  mockConnectionCheck={() => simulateConnection('zoho')}
                  configFields={[
                      { key: 'authToken', labelKey: 'authToken', type: 'password' },
                      { key: 'domain', labelKey: 'domain', type: 'text', placeholder: 'zoho.com' }
                  ]}
              />

               <IntegrationCard 
                  icon={<PipedriveIcon />}
                  name="Pipedrive"
                  description={t('integrations.pipedriveDesc')}
                  t={t}
                  isConnected={integrations.pipedriveConnected}
                  onToggleConnection={() => onConnect('pipedriveConnected', !integrations.pipedriveConnected)}
                  mockConnectionCheck={() => simulateConnection('pipedrive')}
                  configFields={[
                      { key: 'apiToken', labelKey: 'apiToken', type: 'password' }
                  ]}
              />

              <IntegrationCard 
                  icon={<ZapierIcon />}
                  name="Zapier"
                  description={t('integrations.zapierDesc')}
                  t={t}
                  isConnected={integrations.zapierConnected}
                  onToggleConnection={() => onConnect('zapierConnected', !integrations.zapierConnected)}
                  mockConnectionCheck={() => simulateConnection('zapier')}
                  configFields={[
                      { key: 'webhookUrl', labelKey: 'webhookUrl', type: 'url', placeholder: 'https://hooks.zapier.com/...' }
                  ]}
              />

              <IntegrationCard 
                  icon={<ApifyIcon />}
                  name="Apify"
                  description={t('integrations.apifyDesc')}
                  t={t}
                  isConnected={integrations.apifyConnected}
                  onToggleConnection={() => onConnect('apifyConnected', !integrations.apifyConnected)}
                  mockConnectionCheck={() => simulateConnection('apify')}
                  configFields={[
                      { key: 'apiToken', labelKey: 'apiToken', type: 'password' }
                  ]}
              />
          </div>
        </div>
      </main>
      {isGoogleAuthModalOpen && (
          <GoogleAuthModal 
              user={currentUser}
              onClose={() => setIsGoogleAuthModalOpen(false)}
              onSuccess={handleGoogleAuthSuccess}
              t={t}
          />
      )}
    </>
  );
};

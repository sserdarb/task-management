

export interface MailProviderConfig {
    name: string;
    imap: {
        server: string;
        port: number;
    };
    smtp: {
        server: string;
        port: number;
    };
    isAppPasswordRequired?: boolean; // Hint for UI
}

export const mailProviders: Record<string, MailProviderConfig> = {
    // Google / Gmail
    'gmail.com': {
        name: 'Gmail',
        imap: { server: 'imap.gmail.com', port: 993 },
        smtp: { server: 'smtp.gmail.com', port: 465 },
        isAppPasswordRequired: true
    },
    'googlemail.com': {
        name: 'Gmail',
        imap: { server: 'imap.gmail.com', port: 993 },
        smtp: { server: 'smtp.gmail.com', port: 465 },
        isAppPasswordRequired: true
    },

    // Microsoft / Outlook / Hotmail / Live
    'outlook.com': {
        name: 'Outlook',
        imap: { server: 'outlook.office365.com', port: 993 },
        smtp: { server: 'smtp.office365.com', port: 587 }
    },
    'hotmail.com': {
        name: 'Outlook',
        imap: { server: 'outlook.office365.com', port: 993 },
        smtp: { server: 'smtp.office365.com', port: 587 }
    },
    'live.com': {
        name: 'Outlook',
        imap: { server: 'outlook.office365.com', port: 993 },
        smtp: { server: 'smtp.office365.com', port: 587 }
    },
    'office365.com': {
        name: 'Office 365',
        imap: { server: 'outlook.office365.com', port: 993 },
        smtp: { server: 'smtp.office365.com', port: 587 }
    },
    'windowslive.com': {
        name: 'Outlook',
        imap: { server: 'outlook.office365.com', port: 993 },
        smtp: { server: 'smtp.office365.com', port: 587 }
    },
    'msn.com': {
        name: 'MSN',
        imap: { server: 'outlook.office365.com', port: 993 },
        smtp: { server: 'smtp.office365.com', port: 587 }
    },

    // Yahoo & Subsidiaries
    'yahoo.com': {
        name: 'Yahoo Mail',
        imap: { server: 'imap.mail.yahoo.com', port: 993 },
        smtp: { server: 'smtp.mail.yahoo.com', port: 465 },
        isAppPasswordRequired: true
    },
    'yahoo.co.uk': {
        name: 'Yahoo Mail UK',
        imap: { server: 'imap.mail.yahoo.com', port: 993 },
        smtp: { server: 'smtp.mail.yahoo.com', port: 465 },
        isAppPasswordRequired: true
    },
    'aol.com': {
        name: 'AOL',
        imap: { server: 'imap.aol.com', port: 993 },
        smtp: { server: 'smtp.aol.com', port: 465 },
        isAppPasswordRequired: true
    },
    'verizon.net': {
        name: 'Verizon (AOL)',
        imap: { server: 'imap.aol.com', port: 993 },
        smtp: { server: 'smtp.aol.com', port: 465 },
        isAppPasswordRequired: true
    },

    // iCloud
    'icloud.com': {
        name: 'iCloud',
        imap: { server: 'imap.mail.me.com', port: 993 },
        smtp: { server: 'smtp.mail.me.com', port: 587 },
        isAppPasswordRequired: true
    },
    'me.com': {
        name: 'iCloud',
        imap: { server: 'imap.mail.me.com', port: 993 },
        smtp: { server: 'smtp.mail.me.com', port: 587 },
        isAppPasswordRequired: true
    },
    'mac.com': {
        name: 'iCloud',
        imap: { server: 'imap.mail.me.com', port: 993 },
        smtp: { server: 'smtp.mail.me.com', port: 587 },
        isAppPasswordRequired: true
    },

    // Zoho
    'zoho.com': {
        name: 'Zoho Mail',
        imap: { server: 'imap.zoho.com', port: 993 },
        smtp: { server: 'smtp.zoho.com', port: 465 }
    },
    'zoho.eu': {
        name: 'Zoho Mail EU',
        imap: { server: 'imap.zoho.eu', port: 993 },
        smtp: { server: 'smtp.zoho.eu', port: 465 }
    },

    // Yandex
    'yandex.com': {
        name: 'Yandex Mail',
        imap: { server: 'imap.yandex.com', port: 993 },
        smtp: { server: 'smtp.yandex.com', port: 465 },
        isAppPasswordRequired: true
    },
    'yandex.ru': {
        name: 'Yandex Mail',
        imap: { server: 'imap.yandex.com', port: 993 },
        smtp: { server: 'smtp.yandex.com', port: 465 },
        isAppPasswordRequired: true
    },
    'yandex.com.tr': {
        name: 'Yandex Mail',
        imap: { server: 'imap.yandex.com.tr', port: 993 },
        smtp: { server: 'smtp.yandex.com.tr', port: 465 },
        isAppPasswordRequired: true
    },

    // Mail.ru
    'mail.ru': {
        name: 'Mail.ru',
        imap: { server: 'imap.mail.ru', port: 993 },
        smtp: { server: 'smtp.mail.ru', port: 465 }
    },
    'inbox.ru': {
        name: 'Mail.ru',
        imap: { server: 'imap.mail.ru', port: 993 },
        smtp: { server: 'smtp.mail.ru', port: 465 }
    },
    'list.ru': {
        name: 'Mail.ru',
        imap: { server: 'imap.mail.ru', port: 993 },
        smtp: { server: 'smtp.mail.ru', port: 465 }
    },
    'bk.ru': {
        name: 'Mail.ru',
        imap: { server: 'imap.mail.ru', port: 993 },
        smtp: { server: 'smtp.mail.ru', port: 465 }
    },

    // GMX
    'gmx.com': {
        name: 'GMX',
        imap: { server: 'imap.gmx.com', port: 993 },
        smtp: { server: 'mail.gmx.com', port: 587 }
    },
    'gmx.net': {
        name: 'GMX',
        imap: { server: 'imap.gmx.net', port: 993 },
        smtp: { server: 'mail.gmx.net', port: 587 }
    },
    'gmx.de': {
        name: 'GMX',
        imap: { server: 'imap.gmx.net', port: 993 },
        smtp: { server: 'mail.gmx.net', port: 587 }
    },

    // Web.de
    'web.de': {
        name: 'Web.de',
        imap: { server: 'imap.web.de', port: 993 },
        smtp: { server: 'smtp.web.de', port: 587 }
    },

    // Comcast
    'comcast.net': {
        name: 'Comcast',
        imap: { server: 'imap.comcast.net', port: 993 },
        smtp: { server: 'smtp.comcast.net', port: 587 }
    },

    // AT&T
    'att.net': {
        name: 'AT&T',
        imap: { server: 'imap.mail.att.net', port: 993 },
        smtp: { server: 'smtp.mail.att.net', port: 465 }
    },
    'sbcglobal.net': {
        name: 'AT&T (SBCGlobal)',
        imap: { server: 'imap.mail.att.net', port: 993 },
        smtp: { server: 'smtp.mail.att.net', port: 465 }
    },

    // ProtonMail (Requires Bridge, usually localhost, but adding for completeness)
    'protonmail.com': {
        name: 'ProtonMail',
        imap: { server: '127.0.0.1', port: 1143 },
        smtp: { server: '127.0.0.1', port: 1025 }
    },
    'proton.me': {
        name: 'ProtonMail',
        imap: { server: '127.0.0.1', port: 1143 },
        smtp: { server: '127.0.0.1', port: 1025 }
    },

    // Fastmail
    'fastmail.com': {
        name: 'Fastmail',
        imap: { server: 'imap.fastmail.com', port: 993 },
        smtp: { server: 'smtp.fastmail.com', port: 465 }
    },
    'fastmail.fm': {
        name: 'Fastmail',
        imap: { server: 'imap.fastmail.com', port: 993 },
        smtp: { server: 'smtp.fastmail.com', port: 465 }
    },

    // Rackspace
    'rackspace.com': {
        name: 'Rackspace Email',
        imap: { server: 'secure.emailsrvr.com', port: 993 },
        smtp: { server: 'secure.emailsrvr.com', port: 465 }
    },
};

export const detectProvider = (email: string): MailProviderConfig | null => {
    if (!email || !email.includes('@')) return null;
    const domain = email.split('@')[1].toLowerCase().trim();
    
    if (mailProviders[domain]) {
        return mailProviders[domain];
    }

    // Heuristics for subdomains or alternate TLDs
    if (domain.includes('outlook') || domain.includes('office365')) return mailProviders['outlook.com'];
    if (domain.includes('gmail')) return mailProviders['gmail.com'];
    if (domain.includes('yandex')) return mailProviders['yandex.com'];
    if (domain.includes('yahoo')) return mailProviders['yahoo.com'];
    if (domain.includes('icloud') || domain.includes('me.com')) return mailProviders['icloud.com'];
    if (domain.includes('zoho')) return mailProviders['zoho.com'];
    if (domain.includes('gmx')) return mailProviders['gmx.com'];
    if (domain.includes('mail.ru')) return mailProviders['mail.ru'];

    return null;
};


import React, { useState, useEffect } from 'react';
import type { User } from '../types';
import { MailIcon } from './icons/MailIcon';
import { KeyIcon } from './icons/KeyIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';
import { GoogleIcon } from './icons/GoogleIcon';
import { PhoneIcon } from './icons/PhoneIcon';
import { auth } from '../services/firebase';
import { 
    GoogleAuthProvider, 
    signInWithPopup, 
    RecaptchaVerifier, 
    signInWithPhoneNumber,
    ConfirmationResult
} from 'firebase/auth';

type AuthMode = 'login' | 'register' | 'forgotPassword';

interface LoginProps {
  onLogin: (user: User, googleAccessToken?: string) => Promise<void>;
  onRegister: (newUser: User) => Promise<void>;
  onDemoLogin?: () => void;
  users: User[];
  t: (key: string) => string;
  initialMode?: 'login' | 'register';
  onBack: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onRegister, onDemoLogin, users, t, initialMode = 'login', onBack }) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Phone Auth States
  const [isPhoneAuth, setIsPhoneAuth] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const handleAuthError = (err: any) => {
    console.error(err);
    let errorMessage = err.message;
    const errorCode = err.code;

    if (errorCode === 'auth/invalid-credential' || 
        errorCode === 'auth/user-not-found' || 
        errorCode === 'auth/wrong-password') {
        errorMessage = t('login.invalidCredentials');
    } else if (errorCode === 'auth/email-already-in-use') {
        errorMessage = t('login.emailExists');
    } else if (errorCode === 'auth/weak-password') {
        errorMessage = "Password should be at least 6 characters.";
    } else if (errorCode === 'auth/invalid-verification-code') {
        errorMessage = t('login.invalidCode');
    } else if (errorCode === 'auth/unauthorized-domain') {
        errorMessage = "Bu alan adı (domain) yetkilendirilmemiş. Lütfen Firebase Console > Authentication > Settings > Authorized Domains kısmına ekleyin.";
    } else if (errorCode === 'auth/popup-closed-by-user') {
        errorMessage = "Giriş penceresi kapatıldı.";
    } else if (errorCode === 'auth/operation-not-allowed') {
        errorMessage = "Google girişi aktif değil. Firebase Console'dan etkinleştirin.";
    }
    
    setError(errorMessage);
    setIsLoading(false);
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    // Request all necessary scopes upfront for "Magic" experience
    provider.addScope('https://www.googleapis.com/auth/drive'); 
    provider.addScope('https://www.googleapis.com/auth/gmail.readonly');
    
    try {
        const result = await signInWithPopup(auth, provider);
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const token = credential?.accessToken;
        
        if (result.user && token) {
             // Save token to session storage for App.tsx to pick up for auto-config
             sessionStorage.setItem('google_access_token', token);
        }

    } catch (err: any) {
        handleAuthError(err);
    }
  };

  const setupRecaptcha = () => {
      if (!(window as any).recaptchaVerifier) {
          (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
              'size': 'normal',
              'callback': () => {
                  // reCAPTCHA solved
              },
              'expired-callback': () => {
                  setError('reCAPTCHA expired. Please try again.');
              }
          });
      }
  }

  const handleSendCode = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError('');
      try {
          setupRecaptcha();
          const appVerifier = (window as any).recaptchaVerifier;
          const confirmation = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
          setConfirmationResult(confirmation);
          setIsLoading(false);
      } catch (err: any) {
          handleAuthError(err);
      }
  }

  const handleVerifyCode = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      setError('');
      if (!confirmationResult) return;
      
      try {
          await confirmationResult.confirm(verificationCode);
          // Successful login handled by App.tsx
      } catch (err: any) {
          handleAuthError(err);
      }
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    // Execute reCAPTCHA Enterprise
    if ((window as any).grecaptcha) {
        try {
            await new Promise<void>((resolve) => {
                (window as any).grecaptcha.enterprise.ready(async () => {
                    try {
                        const token = await (window as any).grecaptcha.enterprise.execute('6Ldq2BksAAAAAHXfoMfFP9sXc6XMjfvN8FAT7LZG', {action: 'LOGIN'});
                        console.log("reCAPTCHA Enterprise Token:", token);
                    } catch (e) {
                        console.error("reCAPTCHA execution error:", e);
                    }
                    resolve();
                });
            });
        } catch (e) {
            console.warn("reCAPTCHA system skipped or failed", e);
        }
    }

    const tempUser: User = {
        id: 'temp-login',
        name: 'User',
        email: email,
        password: password,
        avatarUrl: '',
        mailSettings: [],
        companyId: '',
        role: 'member'
    };
    
    try {
        await onLogin(tempUser);
    } catch (err: any) {
        handleAuthError(err);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const newUser: User = {
        id: `new-${Date.now()}`,
        name,
        email,
        password,
        avatarUrl: `https://i.pravatar.cc/150?u=${email}`,
        mailSettings: [],
        companyId: 'company-1', 
        role: 'member'
    };

    try {
        await onRegister(newUser);
    } catch (err: any) {
        handleAuthError(err);
    }
  };
  
  const handleForgotSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setMessage(t('login.passwordResetSent').replace('{email}', email));
      setTimeout(() => setMode('login'), 3000);
  };

  const renderPhoneForm = () => {
      if (confirmationResult) {
          return (
             <form onSubmit={handleVerifyCode} className="space-y-4">
                <h2 className="text-xl font-bold text-center text-on-surface">{t('login.enterCode')}</h2>
                <div>
                   <label className="block text-sm font-medium text-muted mb-1">{t('login.codeLabel')}</label>
                   <input 
                       type="text" 
                       value={verificationCode} 
                       onChange={e => setVerificationCode(e.target.value)} 
                       className="w-full p-3 border border-slate-300 rounded-md text-center tracking-widest text-xl bg-white text-slate-900" 
                       placeholder="123456" 
                       required 
                   />
                </div>
                <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-primary text-white p-3 rounded-md hover:bg-indigo-700 disabled:opacity-70 flex items-center justify-center"
                >
                     {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : t('login.verifyCode')}
                </button>
                <button 
                    type="button" 
                    onClick={() => { setConfirmationResult(null); setVerificationCode(''); }}
                    className="w-full text-sm text-slate-500 hover:text-slate-700 mt-2"
                >
                    {t('common.cancel')}
                </button>
             </form>
          );
      }

      return (
          <form onSubmit={handleSendCode} className="space-y-4">
              <h2 className="text-xl font-bold text-center text-on-surface">{t('login.phoneLogin')}</h2>
               <p className="text-sm text-center text-muted mb-4">{t('login.phoneInstruction')}</p>
               <div>
                  <label className="block text-sm font-medium text-muted mb-1">{t('login.phoneNumber')}</label>
                  <div className="relative mt-1">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted"><PhoneIcon /></span>
                      <input 
                          type="tel" 
                          value={phoneNumber} 
                          onChange={e => setPhoneNumber(e.target.value)} 
                          className="w-full p-3 pl-10 border border-slate-300 rounded-md bg-white text-slate-900" 
                          placeholder="+90555..." 
                          required 
                      />
                  </div>
               </div>
               
               <div id="recaptcha-container" className="flex justify-center my-4"></div>

               <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-primary text-white p-3 rounded-md hover:bg-indigo-700 disabled:opacity-70 flex items-center justify-center"
                >
                     {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : t('login.sendCode')}
                </button>
                <button 
                    type="button" 
                    onClick={() => setIsPhoneAuth(false)}
                    className="w-full text-sm text-slate-500 hover:text-slate-700 mt-2"
                >
                    {t('login.emailLogin')}
                </button>
          </form>
      );
  }

  const renderForm = () => {
    if (isPhoneAuth) {
        return renderPhoneForm();
    }

    switch (mode) {
      case 'register':
        return (
          <form onSubmit={handleRegisterSubmit} className="space-y-6">
            <h2 className="text-2xl font-bold text-center text-on-surface">{t('login.createAccount')}</h2>
            <div>
              <label className="block text-sm font-medium text-muted">{t('login.name')}</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required className="mt-1 w-full p-3 border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted">{t('login.email')}</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 w-full p-3 border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted">{t('login.password')}</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 w-full p-3 border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent" />
            </div>
            <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-primary text-white p-3 rounded-md hover:bg-indigo-700 disabled:opacity-70 flex items-center justify-center"
            >
                {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : t('login.register')}
            </button>
            <p className="text-center text-sm">
              {t('login.alreadyHaveAccount')} <button type="button" onClick={() => setMode('login')} className="text-primary hover:underline">{t('login.login')}</button>
            </p>
          </form>
        );
      case 'forgotPassword':
        return (
          <form onSubmit={handleForgotSubmit} className="space-y-6">
            <h2 className="text-2xl font-bold text-center text-on-surface">{t('login.resetPassword')}</h2>
            <p className="text-center text-sm text-muted">{t('login.resetPasswordInstructions')}</p>
            <div>
              <label className="block text-sm font-medium text-muted">{t('login.email')}</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 w-full p-3 border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent" />
            </div>
            <button type="submit" className="w-full bg-primary text-white p-3 rounded-md hover:bg-indigo-700">{t('login.sendResetLink')}</button>
            <p className="text-center text-sm">
              <button type="button" onClick={() => setMode('login')} className="text-primary hover:underline">{t('login.backToLogin')}</button>
            </p>
          </form>
        );
      case 'login':
      default:
        return (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <h2 className="text-2xl font-bold text-center text-on-surface">{t('login.welcome')}</h2>
            
            {/* Social Logins */}
            <div className="space-y-3 mb-4">
                <button
                    type="button"
                    onClick={handleGoogleLogin}
                    className="w-full flex items-center justify-center space-x-2 bg-white border border-slate-300 p-3 rounded-md hover:bg-slate-50 text-slate-700 transition-colors"
                >
                    <GoogleIcon />
                    <span>{t('login.googleLogin')}</span>
                </button>
                 <button
                    type="button"
                    onClick={() => { setIsPhoneAuth(true); setError(''); }}
                    className="w-full flex items-center justify-center space-x-2 bg-white border border-slate-300 p-3 rounded-md hover:bg-slate-50 text-slate-700 transition-colors"
                >
                    <PhoneIcon />
                    <span>{t('login.phoneLogin')}</span>
                </button>
            </div>
            
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-300" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-surface px-2 text-muted">Or continue with email</span>
                </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-muted">{t('login.email')}</label>
              <div className="relative mt-1">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted"><MailIcon/></span>
                 <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full p-3 pl-10 border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent" placeholder="you@example.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted">{t('login.password')}</label>
              <div className="relative mt-1">
                 <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted"><KeyIcon/></span>
                 <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full p-3 pl-10 border border-slate-300 rounded-md bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-primary focus:border-transparent" placeholder="••••••••"/>
              </div>
              <div className="text-right mt-1">
                <button type="button" onClick={() => setMode('forgotPassword')} className="text-sm text-primary hover:underline">{t('login.forgotPassword')}</button>
              </div>
            </div>
            <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-primary text-white p-3 rounded-md hover:bg-indigo-700 disabled:opacity-70 flex items-center justify-center"
            >
                {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : t('login.login')}
            </button>
            <p className="text-center text-sm pt-2">
              {t('login.noAccount')} <button type="button" onClick={() => setMode('register')} className="text-primary hover:underline">{t('login.signUp')}</button>
            </p>
          </form>
        );
    }
  };

  return (
    <div className="min-h-screen w-screen bg-background flex flex-col items-center justify-center p-4 relative">
        <button 
          onClick={onBack}
          className="absolute top-8 left-8 flex items-center space-x-2 text-muted hover:text-primary transition-colors"
        >
          <ChevronLeftIcon />
          <span>{t('common.backToHome')}</span>
        </button>

        <div className="w-full max-w-md">
            <div className="text-center mb-8">
                 <h1 className="text-4xl font-bold text-primary">FlowTask</h1>
                 <p className="text-muted">{t('login.tagline')}</p>
            </div>
            <div className="bg-surface p-8 rounded-xl shadow-2xl">
                {error && (
                    <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-center text-sm flex flex-col items-center">
                        <p>{error}</p>
                    </div>
                )}
                {message && <p className="bg-green-100 text-green-700 p-3 rounded-md mb-4 text-center text-sm">{message}</p>}
                {renderForm()}
            </div>
        </div>
    </div>
  );
};


import React from 'react';
import { LayoutGridIcon } from './icons/LayoutGridIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { IntegrationsIcon } from './icons/IntegrationsIcon';
import { CheckSquareIcon } from './icons/CheckSquareIcon';
import { UserIcon } from './icons/UserIcon';


type Language = 'tr' | 'en' | 'de' | 'sv';

interface LandingPageProps {
  onLogin: () => void;
  onRegister: () => void;
  onDemoLogin: () => void;
  t: (key: string) => string;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string; delay?: string }> = ({ icon, title, description, delay }) => (
    <div className={`bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${delay}`}>
        <div className="w-14 h-14 bg-indigo-50 rounded-xl flex items-center justify-center text-primary mb-6">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
        <p className="text-slate-600 leading-relaxed">{description}</p>
    </div>
);

const PricingCard: React.FC<{
    name: string;
    price: string;
    description: string;
    features: string[];
    isPopular?: boolean;
    buttonText: string;
    onAction: () => void;
}> = ({ name, price, description, features, isPopular, buttonText, onAction }) => (
    <div className={`relative bg-white p-8 rounded-2xl border flex flex-col h-full transition-all duration-300 ${isPopular ? 'border-primary ring-4 ring-primary/10 shadow-2xl scale-105 z-10' : 'border-slate-100 shadow-sm hover:shadow-lg'}`}>
        {isPopular && (
            <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Most Popular
            </span>
        )}
        <div className="mb-8">
            <h3 className="text-xl font-bold text-slate-900 mb-2">{name}</h3>
            <div className="flex items-baseline space-x-1">
                <span className="text-4xl font-extrabold text-slate-900">{price}</span>
                {price !== 'Custom' && <span className="text-slate-500 text-sm">/mo</span>}
            </div>
            <p className="mt-4 text-slate-600 text-sm">{description}</p>
        </div>
        <ul className="space-y-4 mb-8 flex-1">
            {features.map((feature, i) => (
                <li key={i} className="flex items-start space-x-3 text-sm text-slate-700">
                    <div className="mt-1 w-4 h-4 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-[10px] flex-shrink-0">✓</div>
                    <span>{feature}</span>
                </li>
            ))}
        </ul>
        <button 
            onClick={onAction}
            className={`w-full py-3 px-6 rounded-xl font-bold text-sm transition-all ${isPopular ? 'bg-primary text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}`}
        >
            {buttonText}
        </button>
    </div>
);

const TestimonialCard: React.FC<{ quote: string; author: string; avatar: string; role: string }> = ({ quote, author, avatar, role }) => (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
        <div className="flex text-amber-400 mb-4">
            {'★'.repeat(5)}
        </div>
        <p className="text-slate-700 italic text-lg mb-6 flex-1">"{quote}"</p>
        <div className="flex items-center space-x-4">
            <img src={avatar} alt={author} className="w-12 h-12 rounded-full ring-2 ring-indigo-50" />
            <div>
                <p className="font-bold text-sm text-slate-900">{author}</p>
                <p className="text-xs text-slate-500 uppercase tracking-wide">{role}</p>
            </div>
        </div>
    </div>
);

const MockDashboard = () => (
    <div className="relative group perspective-1000">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
        <div className="relative w-full bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden transform rotate-x-12 hover:rotate-x-0 transition-transform duration-700 ease-out">
            {/* App Header */}
            <div className="h-12 bg-white border-b border-slate-200 flex items-center px-4 space-x-4">
                <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <div className="h-6 w-32 bg-slate-100 rounded-md"></div>
                <div className="flex-1"></div>
                <div className="h-8 w-8 rounded-full bg-indigo-100"></div>
            </div>
            
            <div className="flex h-[450px]">
                {/* App Sidebar */}
                <div className="w-16 md:w-56 bg-slate-50 border-r border-slate-200 p-4 hidden md:flex flex-col space-y-4">
                    <div className="h-8 w-full bg-indigo-100 rounded-md flex items-center px-2 space-x-2">
                        <div className="w-4 h-4 bg-indigo-500 rounded"></div>
                        <div className="h-2 w-20 bg-indigo-200 rounded"></div>
                    </div>
                    <div className="space-y-2">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-8 w-full hover:bg-white rounded-md flex items-center px-2 space-x-2 cursor-pointer">
                                <div className="w-4 h-4 bg-slate-300 rounded"></div>
                                <div className="h-2 w-24 bg-slate-200 rounded"></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* App Canvas (Kanban) */}
                <div className="flex-1 bg-slate-100 p-6 overflow-hidden flex space-x-6">
                    {/* Column 1 */}
                    <div className="w-1/3 flex flex-col space-y-4">
                        <div className="flex justify-between items-center mb-2">
                            <div className="h-4 w-16 bg-slate-300 rounded"></div>
                            <div className="h-4 w-6 bg-slate-200 rounded-full"></div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 space-y-3">
                            <div className="h-4 w-3/4 bg-slate-800 rounded"></div>
                            <div className="h-2 w-full bg-slate-200 rounded"></div>
                            <div className="flex justify-between mt-2">
                                <div className="h-4 w-12 bg-red-100 rounded"></div>
                                <div className="h-6 w-6 rounded-full bg-slate-200"></div>
                            </div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 space-y-3 opacity-70">
                             <div className="h-4 w-1/2 bg-slate-700 rounded"></div>
                             <div className="h-2 w-5/6 bg-slate-200 rounded"></div>
                        </div>
                    </div>

                     {/* Column 2 */}
                     <div className="w-1/3 flex flex-col space-y-4">
                        <div className="flex justify-between items-center mb-2">
                            <div className="h-4 w-20 bg-indigo-300 rounded"></div>
                            <div className="h-4 w-6 bg-slate-200 rounded-full"></div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-l-indigo-500 border-slate-200 space-y-3 transform scale-105">
                            <div className="flex items-center space-x-2 mb-1">
                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                <div className="h-3 w-10 bg-slate-200 rounded"></div>
                            </div>
                            <div className="h-4 w-5/6 bg-slate-800 rounded"></div>
                            <div className="h-16 w-full bg-slate-50 rounded border border-dashed border-slate-200 flex items-center justify-center">
                                <div className="h-8 w-8 bg-slate-200 rounded"></div>
                            </div>
                             <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                                <div className="h-5 w-16 bg-indigo-50 text-indigo-600 text-xs flex items-center justify-center rounded">CRM</div>
                                <div className="flex -space-x-2">
                                    <div className="h-6 w-6 rounded-full bg-purple-200 border-2 border-white"></div>
                                    <div className="h-6 w-6 rounded-full bg-blue-200 border-2 border-white"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Column 3 */}
                    <div className="w-1/3 flex flex-col space-y-4 opacity-50">
                        <div className="flex justify-between items-center mb-2">
                            <div className="h-4 w-16 bg-green-300 rounded"></div>
                            <div className="h-4 w-6 bg-slate-200 rounded-full"></div>
                        </div>
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 space-y-3">
                            <div className="h-4 w-2/3 bg-slate-800 rounded"></div>
                            <div className="h-2 w-full bg-slate-200 rounded"></div>
                        </div>
                         <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 space-y-3">
                            <div className="h-4 w-2/3 bg-slate-800 rounded"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
)

const LandingLangSwitcher: React.FC<{ language: Language, setLanguage: (lang: Language) => void }> = ({ language, setLanguage }) => {
     const [isOpen, setIsOpen] = React.useState(false);
     const languages: { code: Language, name: string }[] = [
        { code: 'tr', name: 'TR' },
        { code: 'en', name: 'EN' },
        { code: 'de', name: 'DE' },
        { code: 'sv', name: 'SV' },
    ];
    
    return (
        <div className="relative">
             <button onClick={() => setIsOpen(!isOpen)} className="font-semibold text-slate-600 hover:text-indigo-600 flex items-center space-x-1 text-sm">
                 <span>{language.toUpperCase()}</span>
                 <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
             </button>
             {isOpen && (
                <div className="absolute top-full right-0 mt-2 w-24 bg-white rounded-lg shadow-xl border border-slate-100 z-10 py-1 overflow-hidden">
                    {languages.map(lang => (
                        <button
                            key={lang.code}
                            onClick={() => { setLanguage(lang.code); setIsOpen(false); }}
                            className="block w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                        >
                            {lang.name}
                        </button>
                    ))}
                </div>
             )}
        </div>
    )
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onRegister, onDemoLogin, t, language, setLanguage }) => {
  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900 scroll-smooth">
      
      {/* Modern Gradient Background */}
      <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-100 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-[10%] left-[-10%] w-[600px] h-[600px] bg-purple-50 rounded-full blur-3xl opacity-50"></div>
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-xl border-b border-slate-100 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
               <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white p-2 rounded-lg shadow-lg shadow-indigo-200">
                   <LayoutGridIcon />
               </div>
               <span className="text-2xl font-bold text-slate-900 tracking-tight">FlowTask</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
                <a href="#features" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">{t('landing.navFeatures')}</a>
                <a href="#customers" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">{t('landing.navCustomers')}</a>
                <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">{t('landing.navPricing')}</a>
            </div>

            <div className="flex items-center space-x-6">
              <LandingLangSwitcher language={language} setLanguage={setLanguage} />
              <button onClick={onLogin} className="text-sm font-semibold text-slate-700 hover:text-indigo-600 transition-colors">
                {t('landing.login')}
              </button>
              <button onClick={onRegister} className="text-sm font-semibold bg-slate-900 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-600 transition-all shadow-lg hover:shadow-indigo-200 transform hover:-translate-y-0.5">
                {t('landing.getStarted')}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center">
            <div className="inline-block mb-6 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-sm font-semibold tracking-wide animate-fade-in-up">
                {t('landing.heroTag')}
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-tight">
                {t('landing.heroTitle')}
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-12 leading-relaxed">
                {t('landing.heroSubtitle')}
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4 mb-20">
                <button onClick={onRegister} className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all transform hover:scale-105 shadow-xl shadow-indigo-200">
                    {t('landing.getStarted')} — Free
                </button>
                <button onClick={() => { const el = document.getElementById('pricing'); el?.scrollIntoView({ behavior: 'smooth' }); }} className="px-8 py-4 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all">
                    {t('landing.viewDemo')}
                </button>
            </div>
            
            <div className="relative max-w-5xl mx-auto">
                <MockDashboard />
            </div>
        </div>
      </section>

      {/* Trust Banner */}
      <section className="py-10 border-y border-slate-100 bg-white">
          <div className="max-w-7xl mx-auto px-6 text-center">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-6">{t('landing.trustedBy')}</p>
              <div className="flex flex-wrap justify-center items-center gap-12 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                  <span className="text-2xl font-bold text-slate-800 flex items-center"><span className="w-6 h-6 bg-slate-800 rounded mr-2"></span> ACME Corp</span>
                  <span className="text-2xl font-bold text-slate-800 flex items-center"><span className="w-6 h-6 bg-blue-600 rounded-full mr-2"></span> GlobalTech</span>
                  <span className="text-2xl font-bold text-slate-800 flex items-center"><span className="w-6 h-6 border-2 border-slate-800 rounded-full mr-2"></span> Nexus</span>
                  <span className="text-2xl font-bold text-slate-800 flex items-center"><span className="w-6 h-6 bg-green-500 transform rotate-45 mr-2"></span> StripeLine</span>
              </div>
          </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-50 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-20">
                  <h2 className="text-base text-indigo-600 font-semibold tracking-wide uppercase mb-2">{t('landing.navFeatures')}</h2>
                  <h3 className="text-4xl font-bold text-slate-900 mb-4">{t('landing.featuresTitle')}</h3>
                  <p className="text-xl text-slate-600 max-w-2xl mx-auto">{t('landing.featuresSubtitle')}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <FeatureCard 
                    icon={<LayoutGridIcon />} 
                    title={t('landing.feature1Title')} 
                    description={t('landing.feature1Desc')} 
                    delay=""
                  />
                   <FeatureCard 
                    icon={<SparklesIcon />} 
                    title={t('landing.feature2Title')} 
                    description={t('landing.feature2Desc')} 
                    delay="md:mt-8"
                  />
                   <FeatureCard 
                    icon={<IntegrationsIcon />} 
                    title={t('landing.feature3Title')} 
                    description={t('landing.feature3Desc')} 
                    delay="md:mt-16"
                  />
                  <FeatureCard 
                    icon={<CheckSquareIcon />} 
                    title={t('landing.taskMgmtTitle')} 
                    description={t('landing.taskMgmtDesc')}
                    delay=""
                  />
                   <FeatureCard 
                    icon={<CalendarIcon />} 
                    title={t('landing.smartCalTitle')} 
                    description={t('landing.smartCalDesc')}
                    delay="md:mt-8"
                  />
                   <FeatureCard 
                    icon={<UserIcon />} 
                    title={t('landing.teamCollabTitle')}
                    description={t('landing.teamCollabDesc')}
                    delay="md:mt-16"
                  />
              </div>
          </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-white scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                  <h2 className="text-base text-indigo-600 font-semibold tracking-wide uppercase mb-2">{t('landing.navPricing')}</h2>
                  <h3 className="text-4xl font-bold text-slate-900 mb-4">{t('landing.pricingTitle')}</h3>
                  <p className="text-xl text-slate-600 max-w-2xl mx-auto">{t('landing.pricingSubtitle')}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
                  <PricingCard 
                    name={t('landing.freePlan')}
                    price="$0"
                    description="Essential features for personal task management."
                    features={['Up to 5 Projects', 'Kanban Board', 'Google Calendar Sync', 'Mobile App Access', 'Email Support']}
                    buttonText={t('landing.startFree')}
                    onAction={onRegister}
                  />
                  <PricingCard 
                    name={t('landing.proPlan')}
                    price="$19"
                    description="Advanced tools for growing teams and automated workflows."
                    isPopular={true}
                    features={['Unlimited Projects', 'AI Assistant (Gemini 2.5)', 'Company Chat', 'Multi-Email Sync', 'Advanced Analytics', 'Priority Support']}
                    buttonText="Get Started with Pro"
                    onAction={onRegister}
                  />
                  <PricingCard 
                    name={t('landing.enterprisePlan')}
                    price="Custom"
                    description="Customized solutions for large organizations."
                    features={['SSO & SAML Login', 'Unlimited File Repository', 'Custom API Access', 'Dedicated Account Manager', 'On-premise Options', '99.9% SLA']}
                    buttonText={t('landing.contactUs')}
                    onAction={() => alert(t('landing.contactUs'))}
                  />
              </div>
          </div>
      </section>

      {/* Testimonials (Customers) Section */}
      <section id="customers" className="py-24 bg-indigo-900 text-white relative overflow-hidden scroll-mt-20">
           <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-10">
               <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-indigo-400 blur-3xl"></div>
               <div className="absolute top-1/2 right-0 w-64 h-64 rounded-full bg-purple-500 blur-3xl"></div>
           </div>

           <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="text-center mb-16">
                  <h2 className="text-base text-indigo-300 font-semibold tracking-wide uppercase mb-2">{t('landing.navCustomers')}</h2>
                  <h3 className="text-3xl md:text-4xl font-bold mb-4">{t('landing.testimonialsTitle')}</h3>
                  <p className="text-indigo-200 text-lg">{t('landing.testimonialsSubtitle')}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                  <TestimonialCard 
                    quote={t('landing.testimonial1')}
                    author={t('landing.testimonial1Author')}
                    role="Product Manager @ Nexa"
                    avatar="https://i.pravatar.cc/150?u=a"
                  />
                  <TestimonialCard 
                    quote={t('landing.testimonial2')}
                    author={t('landing.testimonial2Author')}
                    role="Sales Director @ ACME"
                    avatar="https://i.pravatar.cc/150?u=b"
                  />
              </div>
           </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-24 bg-white text-center">
          <div className="max-w-4xl mx-auto px-4">
              <h2 className="text-4xl font-bold text-slate-900 mb-6">{t('landing.ctaTitle')}</h2>
              <p className="text-xl text-slate-600 mb-10">{t('landing.ctaSubtitle')}</p>
              <button onClick={onRegister} className="px-10 py-4 bg-indigo-600 text-white rounded-full font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200">
                  {t('landing.getStarted')}
              </button>
          </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-slate-200 py-16">
          <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
              <div className="col-span-1 md:col-span-1">
                  <div className="flex items-center space-x-2 mb-4">
                      <div className="bg-indigo-600 text-white p-1 rounded">
                        <LayoutGridIcon />
                      </div>
                      <span className="text-xl font-bold text-slate-900">FlowTask</span>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed">
                      {t('landing.footerDesc')}
                  </p>
              </div>
              
              <div>
                  <h4 className="font-bold text-slate-900 mb-4">{t('landing.footerProduct')}</h4>
                  <ul className="space-y-2 text-sm text-slate-600">
                      <li><a href="#features" className="hover:text-indigo-600">{t('landing.navFeatures')}</a></li>
                      <li><a href="#pricing" className="hover:text-indigo-600">{t('landing.navPricing')}</a></li>
                      <li><a href="#customers" className="hover:text-indigo-600">{t('landing.navCustomers')}</a></li>
                  </ul>
              </div>

              <div>
                  <h4 className="font-bold text-slate-900 mb-4">{t('landing.footerResources')}</h4>
                  <ul className="space-y-2 text-sm text-slate-600">
                      <li><a href="#" className="hover:text-indigo-600">Documentation</a></li>
                      <li><a href="#" className="hover:text-indigo-600">API</a></li>
                      <li><a href="#" className="hover:text-indigo-600">Blog</a></li>
                  </ul>
              </div>

              <div>
                  <h4 className="font-bold text-slate-900 mb-4">{t('landing.footerCompany')}</h4>
                  <ul className="space-y-2 text-sm text-slate-600">
                      <li><a href="#" className="hover:text-indigo-600">About Us</a></li>
                      <li><a href="#" className="hover:text-indigo-600">Legal</a></li>
                      <li><a href="#" className="hover:text-indigo-600">Contact</a></li>
                  </ul>
              </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-slate-200 text-center text-slate-400 text-sm">
              {t('landing.copyright')}
          </div>
      </footer>
    </div>
  );
};

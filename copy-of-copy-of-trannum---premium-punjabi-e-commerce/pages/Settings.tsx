
import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ICONS } from '../constants';

const Settings: React.FC = () => {
  const { language, setLanguage, isAdmin } = useApp();

  const t = {
    title: language === 'en' ? 'Account Settings' : 'অ্যাকাউন্ট সেটিংস',
    languagePref: language === 'en' ? 'Language Preference' : 'ভাষা পছন্দ',
    contactSupport: language === 'en' ? 'Contact Support' : 'সাপোর্ট যোগাযোগ',
    followUs: language === 'en' ? 'Follow Us' : 'আমাদের অনুসরণ করুন',
    ownerAccess: language === 'en' ? 'Store Owner Access' : 'স্টোর মালিক প্রবেশাধিকার',
    adminLogin: language === 'en' ? 'Login to Admin Panel' : 'অ্যাডমিন প্যানেলে লগইন করুন',
    goToDashboard: language === 'en' ? 'Go to Admin Dashboard' : 'অ্যাডমিন ড্যাশবোর্ডে যান'
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-heading font-bold text-royal mb-10">{t.title}</h1>

      <div className="space-y-8">
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-royal/5">
          <h2 className="text-xl font-bold text-royal mb-6 flex items-center">
            <ICONS.Settings className="mr-3 text-gold" />
            {t.languagePref}
          </h2>
          <div className="flex space-x-4">
            <button onClick={() => setLanguage('en')} className={`flex-1 py-4 rounded-2xl border-2 transition-all font-bold ${language === 'en' ? 'border-royal bg-royal/5 text-royal' : 'border-gray-100 text-gray-400'}`}>English</button>
            <button onClick={() => setLanguage('bn')} className={`flex-1 py-4 rounded-2xl border-2 transition-all font-bold font-bangla ${language === 'bn' ? 'border-royal bg-royal/5 text-royal' : 'border-gray-100 text-gray-400'}`}>বাংলা</button>
          </div>
        </section>

        <section className="bg-white p-8 rounded-3xl shadow-sm border border-royal/5">
          <h2 className="text-xl font-bold text-royal mb-6 flex items-center">
            <ICONS.Chat className="mr-3 text-gold" />
            {t.contactSupport}
          </h2>
          <div className="flex items-center space-x-6">
            {/* WhatsApp Uiverse Button */}
            <button className="social-btn wa" onClick={() => window.open('https://wa.me/8801234567890', '_blank')}>
              <span className="svgContainer">
                <svg viewBox="0 0 448 512" fill="white" height="1.6em" xmlns="http://www.w3.org/2000/svg"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path></svg>
              </span>
              <span className="BG"></span>
            </button>
            <span className="text-sm font-bold text-royal">WhatsApp Us</span>

            <div className="w-px h-10 bg-royal/5 mx-2"></div>

            {/* Facebook Uiverse Button */}
            <button className="social-btn fb" onClick={() => window.open('https://facebook.com/trannum', '_blank')}>
              <span className="svgContainer">
                <svg viewBox="0 0 320 512" height="1.3em" xmlns="http://www.w3.org/2000/svg" fill="white"><path d="M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z"></path></svg>
              </span>
              <span className="BG"></span>
            </button>
            <span className="text-sm font-bold text-royal">Facebook Page</span>
          </div>
        </section>

        {/* Store Owner Section */}
        <section className="bg-royal/5 p-8 rounded-3xl border border-royal/10 mt-12">
          <h2 className="text-xl font-bold text-royal mb-4 flex items-center">
            <ICONS.Dashboard className="mr-3 text-gold" />
            {t.ownerAccess}
          </h2>
          <p className="text-gray-500 text-sm mb-6">Access store management tools.</p>
          <Link to={isAdmin ? "/admin" : "/admin-login"} className="bg-royal royal-gradient text-white px-8 py-3 rounded-2xl font-bold hover:scale-105 inline-block shadow-xl">
            {isAdmin ? t.goToDashboard : t.adminLogin}
          </Link>
        </section>
      </div>
    </div>
  );
};

export default Settings;

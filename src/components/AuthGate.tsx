import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { AuthSession, StoreSettings } from '../types';
import {
  claimInitialAdmin,
  fetchStaffProfileByEmail,
  signInWithSupabase,
  signUpWithSupabase,
} from '../lib/storage';

interface AuthGateProps {
  mode: 'admin' | 'staff';
  storeSettings: StoreSettings;
  onAuthenticated: (session: AuthSession) => void;
  onBackToStore: () => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  mode,
  storeSettings,
  onAuthenticated,
  onBackToStore,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'setup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isAdminGate = mode === 'admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('يرجى إدخال بريد إلكتروني صحيح (مثل حساب Gmail).');
      return;
    }
    if (password.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }

    setLoading(true);
    try {
      if (isAdminGate && authTab === 'setup') {
        if (fullName.trim().length < 2) {
          setError('يرجى إدخال اسم المدير.');
          return;
        }
        const signUp = await signUpWithSupabase(cleanEmail, password, fullName.trim());
        if (!signUp.ok) {
          setError(signUp.error || 'تعذر إنشاء حساب المدير.');
          return;
        }
        if (signUp.needsEmailConfirmation || !signUp.accessToken) {
          setNotice(
            'تم إنشاء الحساب! افتح رسالة التأكيد في بريدك الإلكتروني (أو عطّل Confirm email في Supabase Auth) ثم سجّل الدخول.'
          );
          setAuthTab('login');
          return;
        }
        await claimInitialAdmin(fullName.trim(), signUp.accessToken);
        const lookup = await fetchStaffProfileByEmail(cleanEmail, signUp.accessToken);
        if (lookup.tableReady && lookup.member && lookup.member.role !== 'admin') {
          setError('يوجد حساب مدير مسجّل بالفعل. يرجى تسجيل الدخول بحساب المدير أو استخدام رابط الاستاف.');
          return;
        }
        onAuthenticated({
          accessToken: signUp.accessToken,
          userId: signUp.userId || '',
          email: cleanEmail,
          fullName: fullName.trim(),
          role: 'admin',
          isActive: true,
          staffTableReady: lookup.tableReady,
        });
        return;
      }

      const res = await signInWithSupabase(cleanEmail, password);
      if (!res.ok || !res.accessToken) {
        setError(res.error || 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
        return;
      }

      let lookup = await fetchStaffProfileByEmail(cleanEmail, res.accessToken);

      // If staff_accounts table is ready and empty (no admin yet), allow the very first admin sign-in via #admin
      if (lookup.tableReady && !lookup.member && isAdminGate) {
        const claim = await claimInitialAdmin(res.fullName || 'المدير', res.accessToken);
        if (claim.claimed) {
          lookup = await fetchStaffProfileByEmail(cleanEmail, res.accessToken);
        }
      }

      if (lookup.tableReady) {
        if (!lookup.member) {
          setError('هذا الحساب غير مضاف في فريق العمل. اطلب من المدير إضافتك من لوحة التحكم.');
          return;
        }
        if (!lookup.member.isActive) {
          setError('تم إيقاف صلاحية هذا الحساب من قبل المدير.');
          return;
        }
        if (isAdminGate && lookup.member.role !== 'admin') {
          setError('هذا الحساب خاص بالاستاف فقط ولا يمكنه فتح لوحة التحكم الكاملة.');
          return;
        }
        onAuthenticated({
          accessToken: res.accessToken,
          userId: res.userId || '',
          email: cleanEmail,
          fullName: lookup.member.fullName || res.fullName || cleanEmail,
          role: lookup.member.role,
          isActive: lookup.member.isActive,
          staffTableReady: true,
        });
        return;
      }

      // staff_accounts table hasn't been created yet — keep safe access for authenticated Supabase user
      onAuthenticated({
        accessToken: res.accessToken,
        userId: res.userId || '',
        email: cleanEmail,
        fullName: res.fullName || (isAdminGate ? 'المدير' : 'استقبال الطلبات'),
        role: isAdminGate ? 'admin' : 'staff',
        isActive: true,
        staffTableReady: false,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-10 sm:py-16 min-h-[calc(100vh-140px)] flex flex-col justify-center">
      <button
        type="button"
        onClick={onBackToStore}
        className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-[#C9B3AE] hover:text-[#D9B372] mb-5 cursor-pointer"
      >
        <ArrowRight className="w-3.5 h-3.5" />
        <span>العودة إلى المتجر</span>
      </button>

      <div className="rounded-3xl glass-panel border-[#D9B372]/25 p-6 sm:p-8 anim-fade-up">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-3.5 rounded-full overflow-hidden border border-[#D9B372]/45 bg-[#2A0B0E] flex items-center justify-center shadow-lg">
            {storeSettings.logoImage ? (
              <img
                src={storeSettings.logoImage}
                alt={storeSettings.storeName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <ShieldCheck className="w-7 h-7 text-[#D9B372]" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-[#FAF3EC]">
            {isAdminGate ? 'دخول لوحة التحكم' : 'صفحة استقبال الطلبات (الاستاف)'}
          </h1>
          <p className="text-xs text-[#C9B3AE] mt-1.5 leading-relaxed">
            {isAdminGate
              ? 'سجّل الدخول بحساب الجيميل وكلمة المرور لإدارة المتجر وفريق العمل.'
              : 'سجّل الدخول بحساب الجيميل وكلمة المرور المسجّل من قبل المدير لاستقبال الطلبات.'}
          </p>
        </div>

        {isAdminGate && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-white/[0.06] border border-white/[0.08] mb-5">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setError('');
              }}
              className={`py-2 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                authTab === 'login' ? 'btn-brand-glow text-white' : 'text-[#C9B3AE]'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('setup');
                setError('');
              }}
              className={`py-2 rounded-full text-xs font-semibold cursor-pointer transition-all inline-flex items-center justify-center gap-1 ${
                authTab === 'setup' ? 'btn-brand-glow text-white' : 'text-[#C9B3AE]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>أول مرة (إنشاء حساب)</span>
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-2xl text-xs bg-[#B82520]/25 border border-[#FF948A]/40 text-[#FFABA3] leading-relaxed"
          >
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-4 p-3 rounded-2xl text-xs bg-[#1B8A4E]/22 border border-[#6CE0A0]/35 text-[#B4F5CE] leading-relaxed">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isAdminGate && authTab === 'setup' && (
            <div>
              <label className="block text-xs font-semibold text-[#E6D6CF] mb-1.5">
                اسم المدير *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="مثال: صاحب المطعم"
                className="w-full px-4 py-3 rounded-2xl bg-[#2A0B0E] border border-[#FAF3EC]/[0.12] text-sm text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#E6D6CF] mb-1.5">
              حساب الجيميل / البريد الإلكتروني *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A98F89] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                dir="ltr"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                className="w-full pr-10 pl-4 py-3 rounded-2xl bg-[#2A0B0E] border border-[#FAF3EC]/[0.12] text-sm text-right text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#E6D6CF] mb-1.5">
              كلمة المرور *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A98F89] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                dir="ltr"
                autoComplete={authTab === 'setup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pr-10 pl-10 py-3 rounded-2xl bg-[#2A0B0E] border border-[#FAF3EC]/[0.12] text-sm text-right text-[#FAF3EC] placeholder:text-[#A98F89] focus:outline-none focus:border-[#D9B372]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A98F89] hover:text-[#E8CE9A] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-brand-glow w-full py-3.5 rounded-full text-sm font-bold text-[#FAF3EC] disabled:opacity-60 cursor-pointer min-h-[48px]"
          >
            {loading
              ? 'جارٍ التحقق...'
              : isAdminGate && authTab === 'setup'
              ? 'إنشاء حساب المدير والدخول'
              : 'دخول'}
          </button>
        </form>

        <p className="text-[11px] text-[#A98F89] text-center mt-5 leading-relaxed">
          تسجيل الدخول مؤمّن عبر Supabase ولا تُحفظ كلمات المرور أو الجلسات داخل ذاكرة المتصفح.
        </p>
      </div>
    </section>
  );
};

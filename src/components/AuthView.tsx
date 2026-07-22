import React, { useState } from 'react';
import { 
  Sparkles, 
  Mail, 
  Lock, 
  User, 
  Building2, 
  ArrowRight, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  Store, 
  KeyRound, 
  RefreshCw,
  Zap,
  TrendingUp,
  ShieldCheck,
  Check,
  Globe,
  Star,
  AlertCircle
} from 'lucide-react';
import { UserAccount, ToneOfVoice, LanguageCode } from '../types';
import { HeroAuthInteractive } from './HeroAuthInteractive';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  sendPasswordResetEmail,
  doc,
  getDoc,
  setDoc
} from '../lib/firebase';

interface AuthViewProps {
  onLoginSuccess: (account: UserAccount) => void;
  initialMode?: 'login' | 'signup' | 'forgot' | 'demo';
  onNavigateToTab?: (tab: string) => void;
}

export const DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: 'user-temitope-1',
    email: 'temitope@royalfragrances.com',
    name: 'Temitope Asalu',
    businessName: 'Royal Oud Fragrances',
    niche: 'Perfume & Fragrance SME',
    businessType: 'Retail & E-commerce SME',
    targetAudience: 'Fashion-conscious shoppers, luxury perfume lovers',
    preferredTone: 'Luxury',
    preferredLanguage: 'English',
    plan: 'Pro Creator',
    tokensUsed: 38,
    tokensLimit: 100,
    createdAt: '2026-01-15',
    connectedPlatforms: {
      instagram: true,
      tiktok: true,
      linkedin: false,
      twitter: true
    }
  },
  {
    id: 'user-sarah-2',
    email: 'sarah@fintechpulse.io',
    name: 'Sarah Chen',
    businessName: 'FinTech Pulse',
    niche: 'SaaS & AI Technology',
    businessType: 'Tech Startup Founder',
    targetAudience: 'Tech founders, software developers, AI enthusiasts',
    preferredTone: 'Educational',
    preferredLanguage: 'English',
    plan: 'Agency Starter',
    tokensUsed: 84,
    tokensLimit: 250,
    createdAt: '2026-02-01',
    connectedPlatforms: {
      instagram: true,
      tiktok: true,
      linkedin: true,
      twitter: true
    }
  },
  {
    id: 'user-chidi-3',
    email: 'chidi@urbanstyles.ng',
    name: 'Chidi Okafor',
    businessName: 'Lagos Urban Styles',
    niche: 'Urban Streetwear & Fashion',
    businessType: 'Clothing Brand SME',
    targetAudience: 'Gen Z shoppers, street fashion lovers in Nigeria',
    preferredTone: 'Energetic',
    preferredLanguage: 'Yoruba',
    plan: 'Pro Creator',
    tokensUsed: 19,
    tokensLimit: 100,
    createdAt: '2026-03-10',
    connectedPlatforms: {
      instagram: true,
      tiktok: true,
      linkedin: false,
      twitter: false
    }
  }
];

export const AuthView: React.FC<AuthViewProps> = ({
  onLoginSuccess,
  initialMode = 'signup',
  onNavigateToTab
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'demo'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [niche, setNiche] = useState('Perfume & Fragrance SME');
  const [tone, setTone] = useState<ToneOfVoice>('Luxury');
  const [language, setLanguage] = useState<LanguageCode>('English');

  // Forgot password flow
  const [forgotEmail, setForgotEmail] = useState('');
  const [isResetSubmitted, setIsResetSubmitted] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // Feedback messages
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setIsSubmitting(true);

    try {
      await sendPasswordResetEmail(auth, forgotEmail);
      setIsResetSubmitted(true);
      setResendTimer(60);

      const interval = setInterval(() => {
        setResendTimer(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: any) {
      console.error("Firebase reset password error:", err);
      setError(err?.message || 'Failed to send reset email. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialAuth = async (provider: 'Google' | 'Apple' | 'GitHub') => {
    setError('');
    setSuccessMsg('');
    setIsSubmitting(true);

    if (provider === 'Google') {
      try {
        setSuccessMsg('Opening Google sign-in window...');
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;

        // Fetch or initialize user document in Firestore
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        let userAccount: UserAccount;

        if (userSnap.exists()) {
          userAccount = userSnap.data() as UserAccount;
        } else {
          userAccount = {
            id: user.uid,
            email: user.email || 'user@google.com',
            name: user.displayName || 'Google User',
            businessName: `${user.displayName || 'Creator'}'s Brand`,
            niche: 'Perfume & Fragrance SME',
            businessType: 'SME / Brand Owner',
            targetAudience: 'Target Customers',
            preferredTone: 'Luxury',
            preferredLanguage: 'English',
            plan: 'Pro Creator',
            tokensUsed: 0,
            tokensLimit: 100,
            createdAt: new Date().toISOString().split('T')[0],
            connectedPlatforms: {
              instagram: true,
              tiktok: true,
              linkedin: true,
              twitter: true
            }
          };
          await setDoc(userRef, userAccount);
        }

        setSuccessMsg('Signed in successfully with Google!');
        onLoginSuccess(userAccount);
      } catch (err: any) {
        console.error("Google Auth Error:", err);
        setError(err?.message || 'Google sign-in failed or popup was closed.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Fallback demo for Apple/GitHub
      setSuccessMsg(`Signing in with ${provider}...`);
      setTimeout(() => {
        const demoUser = DEMO_ACCOUNTS[0];
        const account: UserAccount = {
          ...demoUser,
          id: `user-${provider.toLowerCase()}-${Date.now()}`,
          name: `User via ${provider}`,
          email: `user.${provider.toLowerCase()}@social.com`
        };
        setIsSubmitting(false);
        onLoginSuccess(account);
      }, 600);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (mode === 'login') {
      if (!email || !password) {
        setError('Please enter your email address and password.');
        return;
      }

      setIsSubmitting(true);

      // Check matching demo accounts
      const existingDemo = DEMO_ACCOUNTS.find(a => a.email.toLowerCase() === email.toLowerCase());
      if (existingDemo) {
        setIsSubmitting(false);
        onLoginSuccess(existingDemo);
        return;
      }

      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        // Fetch user account from Firestore
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);

        let userAccount: UserAccount;
        if (userSnap.exists()) {
          userAccount = userSnap.data() as UserAccount;
        } else {
          userAccount = {
            id: uid,
            email: email,
            name: email.split('@')[0].replace('.', ' ') || 'Creator User',
            businessName: businessName || 'My Creator Brand',
            niche: niche || 'General Business',
            businessType: 'SME / Brand Owner',
            targetAudience: 'Target Customers',
            preferredTone: tone,
            preferredLanguage: language,
            plan: 'Pro Creator',
            tokensUsed: 12,
            tokensLimit: 100,
            createdAt: new Date().toISOString().split('T')[0],
            connectedPlatforms: {
              instagram: true,
              tiktok: true,
              linkedin: true,
              twitter: true
            }
          };
          await setDoc(userRef, userAccount);
        }

        setSuccessMsg('Logged in successfully!');
        onLoginSuccess(userAccount);
      } catch (err: any) {
        console.error("Firebase Login Error:", err);
        let msg = 'Authentication failed. Please check your email and password.';
        if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
          msg = 'Invalid email or password. If you do not have an account, click "Sign Up Free".';
        } else if (err.code === 'auth/too-many-requests') {
          msg = 'Too many failed login attempts. Please reset your password or try again later.';
        }
        setError(msg);
      } finally {
        setIsSubmitting(false);
      }
    } else if (mode === 'signup') {
      if (!email || !password || !name) {
        setError('Please fill in your name, email, and password.');
        return;
      }

      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }

      if (password !== confirmPassword && confirmPassword !== '') {
        setError('Passwords do not match. Please verify your password.');
        return;
      }

      if (!agreeTerms) {
        setError('Please accept the Terms of Service to create an account.');
        return;
      }

      setIsSubmitting(true);

      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;

        const newAccount: UserAccount = {
          id: uid,
          email,
          name,
          businessName: businessName || `${name}'s Brand`,
          niche,
          businessType: 'SME / Brand Owner',
          targetAudience: 'Target Customers & Followers',
          preferredTone: tone,
          preferredLanguage: language,
          plan: 'Pro Creator',
          tokensUsed: 0,
          tokensLimit: 100,
          createdAt: new Date().toISOString().split('T')[0],
          connectedPlatforms: {
            instagram: true,
            tiktok: true,
            linkedin: true,
            twitter: true
          }
        };

        // Save profile document in Firestore
        await setDoc(doc(db, 'users', uid), newAccount);

        setSuccessMsg('Account created successfully!');
        onLoginSuccess(newAccount);
      } catch (err: any) {
        console.error("Firebase Signup Error:", err);
        let msg = 'Failed to create account. Please try again.';
        if (err.code === 'auth/email-already-in-use') {
          msg = 'An account with this email already exists. Try logging in instead.';
        } else if (err.code === 'auth/weak-password') {
          msg = 'Password is too weak. Please use at least 6 characters.';
        }
        setError(msg);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 py-6 px-4 sm:py-10 flex items-center justify-center">
      <div className="w-full max-w-7xl bg-slate-900 border border-slate-800 rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.6)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        
        {/* LEFT COLUMN: Holographic 3D Hero Section beside Login & Sign Up */}
        <div className="lg:col-span-7 bg-gradient-to-br from-slate-950 via-indigo-950/90 to-slate-900 text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden border-r border-slate-800/80">
          
          {/* Subtle Ambient Background Glows */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Top Brand & Badge Header */}
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                  <Sparkles className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <span className="font-black text-2xl tracking-tight text-white block">
                    Trenmi<span className="text-indigo-400">.ai</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-indigo-300 bg-indigo-900/80 px-2 py-0.5 rounded border border-indigo-700">
                    Viral AI Creator Suite
                  </span>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-bold">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <span>Next-Gen AI Holographic Radar</span>
              </div>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
                Turn Live Trends Into Viral Posts in <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-300 to-purple-400">Seconds</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed max-w-xl">
                Supercharge your business with AI-powered trend radar, tailored captions, and 1-click multi-format repurposing.
              </p>
            </div>
          </div>

          {/* Interactive Holographic Hero Centerpiece */}
          <HeroAuthInteractive />

          {/* Value Props & Testimonial Footer */}
          <div className="relative z-10 space-y-3 pt-3 border-t border-slate-800">
            {/* Feature Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="flex items-center gap-2 text-indigo-200 bg-white/5 backdrop-blur-xs p-2 rounded-xl border border-white/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-[11px] font-medium">100 AI Credits / Mo</span>
              </div>
              <div className="flex items-center gap-2 text-indigo-200 bg-white/5 backdrop-blur-xs p-2 rounded-xl border border-white/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-[11px] font-medium">4-Channel Socials</span>
              </div>
              <div className="flex items-center gap-2 text-indigo-200 bg-white/5 backdrop-blur-xs p-2 rounded-xl border border-white/10">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-[11px] font-medium">Grounded Search Trends</span>
              </div>
            </div>

            {/* Testimonial Quote */}
            <div className="flex items-center justify-between gap-4 text-xs pt-1">
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-[11px] text-slate-300 italic">
                  "Trenmi AI cut our social content production time from 4 hours down to 3 minutes!"
                </p>
              </div>
              <span className="text-[10px] font-bold text-indigo-300 shrink-0">
                — Temitope A., SME Founder
              </span>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Modern Auth Forms & Interactive Tabs */}
        <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-white text-slate-900">

          
          <div>
            {/* Top Auth Mode Tabs */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); setSuccessMsg(''); }}
                  className={`text-sm font-extrabold transition-all relative pb-2 ${
                    mode === 'login'
                      ? 'text-indigo-600 border-b-2 border-indigo-600'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setError(''); setSuccessMsg(''); }}
                  className={`text-sm font-extrabold transition-all relative pb-2 ${
                    mode === 'signup'
                      ? 'text-indigo-600 border-b-2 border-indigo-600'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Sign Up Free
                </button>
              </div>

              <button
                type="button"
                onClick={() => { setMode('demo'); setError(''); setSuccessMsg(''); }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                  mode === 'demo'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300 shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                <span>Quick Demo Accounts</span>
              </button>
            </div>

            {/* Error or Success Banners */}
            {error && (
              <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium animate-in fade-in">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* MODE: FORGOT PASSWORD */}
            {mode === 'forgot' ? (
              <div className="space-y-5 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">Reset Your Password</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter your registered email address below and we'll send you an instant password reset link.
                  </p>
                </div>

                {!isResetSubmitted ? (
                  <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Account Email Address</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                    >
                      <span>Send Reset Link</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                      <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Check Your Inbox!</h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        We sent a password recovery link to <strong className="text-indigo-700">{forgotEmail}</strong>. Please click the link inside to set a new password.
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Didn't receive code?</span>
                      <button
                        disabled={resendTimer > 0}
                        onClick={handleForgotPasswordSubmit}
                        className="text-indigo-600 font-bold hover:underline disabled:opacity-50"
                      >
                        {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Link'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors"
                  >
                    ← Back to Log In
                  </button>
                </div>
              </div>
            ) : mode === 'demo' ? (
              /* MODE: QUICK DEMO ACCOUNTS */
              <div className="space-y-4 animate-in fade-in duration-200">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">1-Click Demo Profiles</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Experience Trenmi AI instantly with realistic creator and SME accounts:
                  </p>
                </div>

                <div className="space-y-3">
                  {DEMO_ACCOUNTS.map((demo) => (
                    <div
                      key={demo.id}
                      onClick={() => onLoginSuccess(demo)}
                      className="p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-300 transition-all cursor-pointer group flex items-center justify-between shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center justify-center text-sm shadow-xs">
                          {demo.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {demo.name}
                            </span>
                            <span className="px-2 py-0.2 rounded text-[9px] font-extrabold bg-indigo-100 text-indigo-700 uppercase">
                              {demo.plan}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 block truncate max-w-[240px]">
                            {demo.businessName} • {demo.niche}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline">
                          Select & Enter
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* MODE: LOG IN / SIGN UP FORMS */
              <div className="space-y-5 animate-in fade-in duration-200">
                
                {/* Social Login Buttons */}
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSocialAuth('Google')}
                    className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 hover:border-slate-300"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                    <span>Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialAuth('Apple')}
                    className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 hover:border-slate-300"
                  >
                    <svg className="w-4 h-4 shrink-0 fill-current text-slate-900" viewBox="0 0 24 24">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.09c.67-.82 1.13-1.96.99-3.09-1 .04-2.2.67-2.9 1.48-.62.71-1.16 1.87-1.01 2.98 1.12.09 2.25-.55 2.92-1.37z"/>
                    </svg>
                    <span>Apple</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialAuth('GitHub')}
                    className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 hover:border-slate-300"
                  >
                    <svg className="w-4 h-4 shrink-0 fill-current text-slate-900" viewBox="0 0 24 24">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                    </svg>
                    <span>GitHub</span>
                  </button>
                </div>

                <div className="relative flex items-center justify-center my-4">
                  <div className="border-t border-slate-200 w-full" />
                  <span className="bg-white px-3 text-[11px] text-slate-400 font-medium shrink-0">
                    or continue with email
                  </span>
                </div>

                {/* Form Fields */}
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  
                  {mode === 'signup' && (
                    <>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 mb-1 block">Full Name</label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Temitope Asalu"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-slate-700 mb-1 block">Business Name (Optional)</label>
                          <div className="relative">
                            <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                            <input
                              type="text"
                              value={businessName}
                              onChange={(e) => setBusinessName(e.target.value)}
                              placeholder="e.g. Royal Oud Fragrances"
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-slate-700 mb-1 block">Business Niche</label>
                          <div className="relative">
                            <Store className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                            <select
                              value={niche}
                              onChange={(e) => setNiche(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                            >
                              <option value="Perfume & Fragrance SME">Perfume & Fragrance SME</option>
                              <option value="SaaS & AI Technology">SaaS & AI Technology</option>
                              <option value="Urban Fashion & Beauty">Urban Fashion & Beauty</option>
                              <option value="Restaurant & Food SME">Restaurant & Food SME</option>
                              <option value="Real Estate & Interior">Real Estate & Interior</option>
                              <option value="Personal Brand & Coach">Personal Brand & Coach</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-slate-700 mb-1 block">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-700 block">Password</label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => setMode('forgot')}
                          className="text-[11px] text-indigo-600 font-bold hover:underline"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-10 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {mode === 'signup' && (
                    <div>
                      <label className="text-xs font-semibold text-slate-700 mb-1 block">Confirm Password</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-indigo-500"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {/* Checkboxes */}
                  <div className="flex items-center justify-between pt-1">
                    {mode === 'login' ? (
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span>Remember me for 30 days</span>
                      </label>
                    ) : (
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600">
                        <input
                          type="checkbox"
                          checked={agreeTerms}
                          onChange={(e) => setAgreeTerms(e.target.checked)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span>I agree to the <a href="#terms" className="text-indigo-600 hover:underline">Terms of Service</a> and <a href="#privacy" className="text-indigo-600 hover:underline">Privacy Policy</a></span>
                      </label>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs shadow-md shadow-indigo-100 transition-all flex items-center justify-center gap-2 mt-3 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>Authenticating with Firebase...</span>
                      </>
                    ) : (
                      <>
                        <span>{mode === 'signup' ? 'Create Personal Account' : 'Log In to Workspace'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="pt-2 text-center text-xs text-slate-500">
                    {mode === 'signup' ? (
                      <span>Already have an account? <button type="button" onClick={() => setMode('login')} className="text-indigo-600 font-bold hover:underline">Log In</button></span>
                    ) : (
                      <span>Don't have an account yet? <button type="button" onClick={() => setMode('signup')} className="text-indigo-600 font-bold hover:underline">Sign Up Free</button></span>
                    )}
                  </div>

                </form>
              </div>
            )}

          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>Secured with 256-bit encryption & Firebase Auth.</span>
            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 font-bold flex items-center gap-1 text-[10px]">
              <ShieldCheck className="w-3 h-3 text-amber-600" />
              <span>Firebase Auth Connected</span>
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};

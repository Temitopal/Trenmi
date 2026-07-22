import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TrendDiscoveryView } from './components/TrendDiscoveryView';
import { IdeaGeneratorView } from './components/IdeaGeneratorView';
import { CaptionGeneratorView } from './components/CaptionGeneratorView';
import { RepurposerView } from './components/RepurposerView';
import { SavedLibraryView } from './components/SavedLibraryView';
import { NicheProfileModal } from './components/NicheProfileModal';
import { AuthView, DEMO_ACCOUNTS } from './components/AuthView';
import { AccountSettingsView } from './components/AccountSettingsView';

import { 
  auth, 
  db, 
  onAuthStateChanged, 
  signOut, 
  doc, 
  getDoc, 
  setDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  onSnapshot
} from './lib/firebase';

import { 
  UserProfile, 
  UserAccount,
  Trend, 
  ContentIdea, 
  CaptionOutput, 
  RepurposedOutput, 
  SavedItem, 
  TrendCategory 
} from './types';
import { INITIAL_TRENDS } from './data/mockTrends';

const LOCAL_STORAGE_PROFILE_KEY = 'trenmi_user_profile_v1';
const LOCAL_STORAGE_SAVED_KEY = 'trenmi_saved_items_v1';
const LOCAL_STORAGE_USER_KEY = 'trenmi_current_user_v1';

const DEFAULT_PROFILE: UserProfile = {
  name: 'Temitope Asalu',
  niche: 'Perfume & Fragrance SME',
  businessType: 'Retail & E-commerce SME',
  targetAudience: 'Fashion-conscious shoppers, luxury perfume lovers',
  preferredTone: 'Luxury',
  preferredLanguage: 'English'
};

export default function App() {
  const [activeTab, setActiveTab] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
      return stored ? 'dashboard' : 'auth';
    } catch {
      return 'auth';
    }
  });
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup' | 'forgot' | 'demo'>('signup');

  // User Account State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_PROFILE_KEY);
      if (stored) return JSON.parse(stored);
      if (currentUser) {
        return {
          name: currentUser.name,
          niche: currentUser.niche,
          businessType: currentUser.businessType,
          targetAudience: currentUser.targetAudience,
          preferredTone: currentUser.preferredTone,
          preferredLanguage: currentUser.preferredLanguage
        };
      }
      return DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_SAVED_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [trends, setTrends] = useState<Trend[]>(INITIAL_TRENDS);
  const [isLoadingLiveTrends, setIsLoadingLiveTrends] = useState<boolean>(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  // Workflow bridge states
  const [prefilledTrendTopic, setPrefilledTrendTopic] = useState<string>('');
  const [selectedIdeaForCaption, setSelectedIdeaForCaption] = useState<ContentIdea | null>(null);

  // Listen to Firebase Auth state change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const userSnap = await getDoc(userRef);

          let account: UserAccount;
          if (userSnap.exists()) {
            account = userSnap.data() as UserAccount;
          } else {
            account = {
              id: firebaseUser.uid,
              email: firebaseUser.email || 'user@firebase.com',
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Creator User',
              businessName: `${firebaseUser.displayName || 'Creator'}'s Brand`,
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
            await setDoc(userRef, account);
          }

          setCurrentUser(account);
          setUserProfile({
            name: account.name,
            niche: account.niche,
            businessType: account.businessType,
            targetAudience: account.targetAudience,
            preferredTone: account.preferredTone,
            preferredLanguage: account.preferredLanguage
          });

          if (activeTab === 'auth') {
            setActiveTab('dashboard');
          }
        } catch (e) {
          console.error("Error loading user profile from Firestore:", e);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync Saved Items with Firestore when logged in via Firebase
  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'savedItems'),
      where('userId', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemsFromDb: SavedItem[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        itemsFromDb.push({
          id: docSnap.id,
          type: data.type,
          title: data.title,
          data: data.data,
          savedAt: data.createdAt || new Date().toISOString()
        });
      });
      if (itemsFromDb.length > 0) {
        setSavedItems(itemsFromDb);
      }
    }, (err) => {
      console.warn("Firestore snapshot error:", err);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Persist Current User
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
      }
    } catch (e) {
      console.error("Failed to save user to localStorage:", e);
    }
  }, [currentUser]);

  // Persist Profile
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_PROFILE_KEY, JSON.stringify(userProfile));
    } catch (e) {
      console.error("Failed to save profile to localStorage:", e);
    }
  }, [userProfile]);

  // Persist Saved Items
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_SAVED_KEY, JSON.stringify(savedItems));
    } catch (e) {
      console.error("Failed to save items to localStorage:", e);
    }
  }, [savedItems]);

  const handleLoginSuccess = (account: UserAccount) => {
    setCurrentUser(account);
    setUserProfile({
      name: account.name,
      niche: account.niche,
      businessType: account.businessType,
      targetAudience: account.targetAudience,
      preferredTone: account.preferredTone,
      preferredLanguage: account.preferredLanguage
    });
    setActiveTab('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Signout error:", e);
    }
    setCurrentUser(null);
    setActiveTab('auth');
    setAuthInitialMode('login');
  };

  const handleOpenAuth = (mode: 'login' | 'signup' | 'forgot' | 'demo' = 'signup') => {
    setAuthInitialMode(mode);
    setActiveTab('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateAccount = async (updated: Partial<UserAccount>) => {
    if (!currentUser) return;
    const updatedAccount = { ...currentUser, ...updated };
    setCurrentUser(updatedAccount);
    setUserProfile(prev => ({
      ...prev,
      name: updated.name || prev.name,
      niche: updated.niche || prev.niche,
      businessType: updated.businessType || prev.businessType,
      targetAudience: updated.targetAudience || prev.targetAudience,
      preferredTone: updated.preferredTone || prev.preferredTone,
      preferredLanguage: updated.preferredLanguage || prev.preferredLanguage
    }));

    if (auth.currentUser) {
      try {
        await setDoc(doc(db, 'users', auth.currentUser.uid), updatedAccount, { merge: true });
      } catch (e) {
        console.error("Error updating account in Firestore:", e);
      }
    }
  };

  const handleUpdateProfile = async (partial: Partial<UserProfile>) => {
    setUserProfile(prev => ({ ...prev, ...partial }));
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        name: partial.name || currentUser.name,
        niche: partial.niche || currentUser.niche,
        businessType: partial.businessType || currentUser.businessType,
        targetAudience: partial.targetAudience || currentUser.targetAudience,
        preferredTone: partial.preferredTone || currentUser.preferredTone,
        preferredLanguage: partial.preferredLanguage || currentUser.preferredLanguage
      };
      setCurrentUser(updatedUser);

      if (auth.currentUser) {
        try {
          await setDoc(doc(db, 'users', auth.currentUser.uid), updatedUser, { merge: true });
        } catch (e) {
          console.error("Error updating profile in Firestore:", e);
        }
      }
    }
  };

  const handleNavigate = (tab: string, extraData?: any) => {
    if (tab === 'ideas' && extraData?.trendTopic) {
      setPrefilledTrendTopic(extraData.trendTopic);
    }
    if (tab === 'caption' && extraData?.idea) {
      setSelectedIdeaForCaption(extraData.idea);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Saved Items Logic
  const handleSaveTrend = async (trend: Trend) => {
    if (savedItems.some(i => i.data.id === trend.id)) return;
    const newItem: SavedItem = {
      id: `saved-trend-${Date.now()}`,
      type: 'trend',
      title: trend.title,
      data: trend,
      savedAt: new Date().toISOString()
    };
    setSavedItems(prev => [newItem, ...prev]);

    if (auth.currentUser) {
      try {
        await addDoc(collection(db, 'savedItems'), {
          userId: auth.currentUser.uid,
          type: 'trend',
          title: trend.title,
          data: trend,
          createdAt: new Date().toISOString()
        });
      } catch (e) {
        console.error("Error saving trend to Firestore:", e);
      }
    }
  };

  const handleSaveIdea = async (idea: ContentIdea) => {
    if (savedItems.some(i => i.data.id === idea.id)) return;
    const newItem: SavedItem = {
      id: `saved-idea-${Date.now()}`,
      type: 'idea',
      title: idea.title,
      data: idea,
      savedAt: new Date().toISOString()
    };
    setSavedItems(prev => [newItem, ...prev]);

    if (auth.currentUser) {
      try {
        await addDoc(collection(db, 'savedItems'), {
          userId: auth.currentUser.uid,
          type: 'idea',
          title: idea.title,
          data: idea,
          createdAt: new Date().toISOString()
        });
      } catch (e) {
        console.error("Error saving idea to Firestore:", e);
      }
    }
  };

  const handleSaveCaption = async (caption: CaptionOutput) => {
    if (savedItems.some(i => i.data.id === caption.id)) return;
    const newItem: SavedItem = {
      id: `saved-cap-${Date.now()}`,
      type: 'caption',
      title: caption.topic,
      data: caption,
      savedAt: new Date().toISOString()
    };
    setSavedItems(prev => [newItem, ...prev]);

    if (auth.currentUser) {
      try {
        await addDoc(collection(db, 'savedItems'), {
          userId: auth.currentUser.uid,
          type: 'caption',
          title: caption.topic,
          data: caption,
          createdAt: new Date().toISOString()
        });
      } catch (e) {
        console.error("Error saving caption to Firestore:", e);
      }
    }
  };

  const handleSaveRepurposed = async (repurposed: RepurposedOutput) => {
    if (savedItems.some(i => i.data.id === repurposed.id)) return;
    const newItem: SavedItem = {
      id: `saved-rep-${Date.now()}`,
      type: 'repurpose',
      title: `Repurposed Asset (${new Date().toLocaleTimeString()})`,
      data: repurposed,
      savedAt: new Date().toISOString()
    };
    setSavedItems(prev => [newItem, ...prev]);

    if (auth.currentUser) {
      try {
        await addDoc(collection(db, 'savedItems'), {
          userId: auth.currentUser.uid,
          type: 'repurpose',
          title: `Repurposed Asset (${new Date().toLocaleTimeString()})`,
          data: repurposed,
          createdAt: new Date().toISOString()
        });
      } catch (e) {
        console.error("Error saving repurposed asset to Firestore:", e);
      }
    }
  };

  const handleRemoveSavedItem = (id: string) => {
    setSavedItems(prev => prev.filter(item => item.id !== id));
  };

  const handleClearAllSaved = () => {
    if (confirm("Are you sure you want to clear your saved library?")) {
      setSavedItems([]);
    }
  };

  // Live Grounded Search Trends
  const handleRefreshLiveTrends = async (category: TrendCategory, query: string) => {
    setIsLoadingLiveTrends(true);
    try {
      const res = await fetch('/api/gemini/trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, query })
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.trends) && data.trends.length > 0) {
        setTrends(data.trends);
      }
    } catch (err) {
      console.error("Failed to fetch live trends:", err);
    } finally {
      setIsLoadingLiveTrends(false);
    }
  };

  const savedTrendIds = savedItems.filter(i => i.type === 'trend').map(i => i.data.id);
  const savedIdeaIds = savedItems.filter(i => i.type === 'idea').map(i => i.data.id);
  const savedCaptionIds = savedItems.filter(i => i.type === 'caption').map(i => i.data.id);
  const savedRepurposedIds = savedItems.filter(i => i.type === 'repurpose').map(i => i.data.id);

  if (activeTab === 'auth' || !currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white antialiased">
        <AuthView
          initialMode={authInitialMode}
          onLoginSuccess={handleLoginSuccess}
          onNavigateToTab={handleNavigate}
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white antialiased overflow-hidden">
      
      {/* Left Sidebar Menu */}
      <Sidebar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        savedCount={savedItems.length}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Top Navigation Header */}
        <Header
          currentUser={currentUser}
          userProfile={userProfile}
          onOpenProfile={() => setIsProfileModalOpen(true)}
          onOpenAuth={handleOpenAuth}
          onNavigate={handleNavigate}
          activeTab={activeTab}
          onLogout={handleLogout}
        />

        {/* Main Workspace Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto w-full pb-24">
            {activeTab === 'dashboard' && (
              <DashboardView
                currentUser={currentUser}
                userProfile={userProfile}
                onUpdateProfile={handleUpdateProfile}
                onNavigate={handleNavigate}
                onOpenAuth={handleOpenAuth}
                trends={trends}
                savedItems={savedItems}
              />
            )}

            {activeTab === 'trends' && (
              <TrendDiscoveryView
                trends={trends}
                onSaveTrend={handleSaveTrend}
                savedTrendIds={savedTrendIds}
                onSelectTrendForContent={(trendTitle) => handleNavigate('ideas', { trendTopic: trendTitle })}
                onRefreshLiveTrends={handleRefreshLiveTrends}
                isLoadingLiveTrends={isLoadingLiveTrends}
              />
            )}

            {activeTab === 'ideas' && (
              <IdeaGeneratorView
                userProfile={userProfile}
                prefilledTrendTopic={prefilledTrendTopic}
                onGenerateCaptionFromIdea={(idea) => handleNavigate('caption', { idea })}
                onSaveIdea={handleSaveIdea}
                savedIdeaIds={savedIdeaIds}
              />
            )}

            {activeTab === 'caption' && (
              <CaptionGeneratorView
                userProfile={userProfile}
                initialIdea={selectedIdeaForCaption}
                onSaveCaption={handleSaveCaption}
                savedCaptionIds={savedCaptionIds}
              />
            )}

            {activeTab === 'repurpose' && (
              <RepurposerView
                userProfile={userProfile}
                onSaveRepurposed={handleSaveRepurposed}
                savedRepurposedIds={savedRepurposedIds}
              />
            )}

            {activeTab === 'saved' && (
              <SavedLibraryView
                savedItems={savedItems}
                onRemoveSavedItem={handleRemoveSavedItem}
                onClearAll={handleClearAllSaved}
                onNavigate={handleNavigate}
              />
            )}

            {activeTab === 'account' && currentUser && (
              <AccountSettingsView
                currentUser={currentUser}
                onUpdateAccount={handleUpdateAccount}
                onLogout={handleLogout}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modal Profile Selector */}
      <NicheProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        userProfile={userProfile}
        onSaveProfile={handleUpdateProfile}
      />

    </div>
  );
}

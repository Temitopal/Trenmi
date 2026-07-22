export type TrendCategory = 
  | 'All'
  | 'Technology'
  | 'Business'
  | 'AI'
  | 'Entertainment'
  | 'Sports'
  | 'Education'
  | 'Fashion'
  | 'Local Business';

export interface Trend {
  id: string;
  title: string;
  summary: string;
  source: string;
  category: TrendCategory;
  publishedAt: string;
  url?: string;
  viralScore: number; // 0 - 100
  keyTakeaways: string[];
  viralHookIdea: string;
  engagementTip: string;
}

export type SocialPlatform = 'TikTok' | 'Instagram' | 'LinkedIn' | 'X/Twitter' | 'YouTube Shorts';

export interface ContentIdea {
  id: string;
  title: string;
  platform: SocialPlatform;
  angle: string;
  hook: string;
  concept: string;
  executionSteps: string[];
  estimatedReach: 'High' | 'Viral' | 'Targeted';
  category: string;
  businessNiche?: string;
}

export type ToneOfVoice = 'Humorous' | 'Professional' | 'Energetic' | 'Luxury' | 'Educational' | 'Storytelling' | 'Casual';

export type LanguageCode = 'English' | 'Yoruba' | 'Igbo' | 'Hausa';

export interface CaptionOutput {
  id: string;
  topic: string;
  hook: string;
  body: string;
  callToAction: string;
  hashtags: string[];
  language: LanguageCode;
  platform: SocialPlatform;
  tone: ToneOfVoice;
  translatedBody?: string;
  createdAt: string;
}

export interface RepurposedOutput {
  id: string;
  originalText: string;
  targetPlatform?: string;
  targetFormat?: string;
  generatedContent?: any; // string, string[], or object depending on format
  instagramCaption?: string;
  linkedInPost?: string;
  xThread?: string[];
  tikTokScript?: {
    hook: string;
    visuals: string;
    audioScript: string;
  };
  language: LanguageCode;
  createdAt: string;
}

export interface ConnectedPlatforms {
  instagram: boolean;
  tiktok: boolean;
  linkedin: boolean;
  twitter: boolean;
}

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  niche: string;
  businessName: string;
  businessType: string;
  targetAudience: string;
  preferredTone: ToneOfVoice;
  preferredLanguage: LanguageCode;
  plan: 'Free Trial' | 'Pro Creator' | 'Agency Starter';
  tokensUsed: number;
  tokensLimit: number;
  createdAt: string;
  connectedPlatforms: ConnectedPlatforms;
}

export interface UserProfile {
  name: string;
  niche: string;
  businessType: string;
  targetAudience: string;
  preferredTone: ToneOfVoice;
  preferredLanguage: LanguageCode;
}

export interface SavedItem {
  id: string;
  type: 'trend' | 'idea' | 'caption' | 'repurpose';
  title: string;
  data: Trend | ContentIdea | CaptionOutput | RepurposedOutput;
  savedAt: string;
}

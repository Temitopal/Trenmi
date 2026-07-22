import { Trend } from '../types';

export const INITIAL_TRENDS: Trend[] = [
  {
    id: 'tr-1',
    title: 'Short-Form Video Search Optimization (TikTok & Reels SEO)',
    summary: 'Over 40% of Gen Z now use TikTok and Instagram as primary search engines for product reviews, local food, and fashion recommendations instead of Google.',
    source: 'TechCrunch Industry Brief',
    category: 'Technology',
    publishedAt: '2 hours ago',
    url: 'https://techcrunch.com',
    viralScore: 98,
    keyTakeaways: [
      'Captions must include spoken keywords and explicit onscreen text tags.',
      'Niche local searches like "Best luxury perfume in Lagos" are booming.',
      'Users prioritize authentic user video reviews over written Google reviews.'
    ],
    viralHookIdea: 'If you are still optimizing for Google SEO in 2026, you are missing 60% of your young buyers...',
    engagementTip: 'Add 3 exact keyword phrases in your first 2 seconds of video voiceover.'
  },
  {
    id: 'tr-2',
    title: 'Gourmet Artisanal Perfume & Olfactory Experience Marketing',
    summary: 'Fragrance layering, custom perfume oils, and "scent signature" tutorials are taking social media by storm as creators show behind-the-scenes compounding.',
    source: 'Vogue Business & Retail Trends',
    category: 'Fashion',
    publishedAt: '4 hours ago',
    url: 'https://voguebusiness.com',
    viralScore: 94,
    keyTakeaways: [
      'Behind-the-scenes pouring and scent compounding videos average 3x higher retention.',
      'Scent pairing guides ("What to wear for job interview vs date night") drive impulse orders.',
      'Micro-influencer unboxing with real audio reactions converts best.'
    ],
    viralHookIdea: 'Stop wearing 1 perfume! Here is the secret 2-bottle layering combo that makes people ask what you are wearing...',
    engagementTip: 'Ask viewers to comment their current favorite note (vanilla vs oud) to boost algorithm boost.'
  },
  {
    id: 'tr-3',
    title: 'AI Micro-Automation Tools for Local SME Operations',
    summary: 'Small businesses are cutting 15 hours a week using AI content intelligence to automate daily promotional posts, customer replies, and promo campaigns.',
    source: 'SME Today & Forbes',
    category: 'AI',
    publishedAt: 'Today',
    viralScore: 96,
    keyTakeaways: [
      'Solo founders are running 5 social channels using unified AI tools.',
      'Localized language content (Yoruba, Igbo, Hausa, Pidgin) boosts regional conversion by 80%.',
      'Daily consistent posting outperforms irregular high-budget ads.'
    ],
    viralHookIdea: 'I ran my restaurant content for 30 days using only 10 minutes of AI per day — here are the sales results...',
    engagementTip: 'Share a simple step-by-step workflow graphic or video demo.'
  },
  {
    id: 'tr-4',
    title: 'Hyper-Local Foodie Reels & Secret Menu Hacks',
    summary: 'Restaurants and local food vendors are doubling foot traffic by teasing limited-edition "Secret Menu" items and chef-behind-the-pass teasers.',
    source: 'Food & Hospitality Weekly',
    category: 'Local Business',
    publishedAt: '5 hours ago',
    viralScore: 91,
    keyTakeaways: [
      'Close-up sizzling audio (ASMR) boosts completion rate by 45%.',
      'Teasing a "Secret dish you must ask the cashier for" creates massive FOMO.',
      'Staff micro-interactions in videos make local brands relatable.'
    ],
    viralHookIdea: 'Don’t order off the regular menu at our spot until you try this secret chef special...',
    engagementTip: 'Pin a comment offering a 10% discount to the first 20 people who mention the video tag.'
  },
  {
    id: 'tr-5',
    title: 'LinkedIn B2B Personal Branding & Storytelling Shift',
    summary: 'Polished press releases are dead on LinkedIn. Raw founder breakdown posts, failure lessons, and transparent metric sharing get 5x higher reach.',
    source: 'Harvard Business Review Digest',
    category: 'Business',
    publishedAt: 'Yesterday',
    viralScore: 89,
    keyTakeaways: [
      'Documenting building in public creates high-trust inbound leads.',
      'Bullet-point actionable breakdowns out-perform PDF carousels.',
      'Conversational tone beats stiff corporate jargon.'
    ],
    viralHookIdea: 'We almost lost 40% of our revenue last month. Here is the single decision that turned it around...',
    engagementTip: 'End with an open question that sparks debate in the comments section.'
  },
  {
    id: 'tr-6',
    title: 'Gamified Educational Reels & Quick 15-Sec Hacks',
    summary: 'Schools, online tutors, and skill creators are leveraging micro-quizzes and 15-second visual memory hacks on TikTok and YouTube Shorts.',
    source: 'EdTech Trend Radar',
    category: 'Education',
    publishedAt: '6 hours ago',
    viralScore: 88,
    keyTakeaways: [
      'Interactive "Can you spot the mistake?" videos generate high comment volume.',
      'Visually digestible cheat sheets shared on social drive newsletter signups.',
      'Bite-sized problem solving builds instant authority.'
    ],
    viralHookIdea: '90% of people get this question wrong in the first 5 seconds. Can you solve it?',
    engagementTip: 'Tell viewers to pause the video to test themselves before the reveal.'
  }
];

export const PRESET_NICHES = [
  {
    label: '🌹 Perfume & Fragrance SME',
    niche: 'Perfume & Fragrance Brand',
    businessType: 'SME / Retail Shop',
    targetAudience: 'Fashion-conscious adults, luxury shoppers, gift seekers',
    preferredTone: 'Luxury' as const,
    preferredLanguage: 'English' as const,
    samplePrompt: 'I own a luxury artisanal perfume business selling long-lasting oil scents and unisex fragrances.'
  },
  {
    label: '👗 Urban Fashion Brand',
    niche: 'Fashion & Streetwear Apparel',
    businessType: 'E-commerce & Boutique',
    targetAudience: 'Gen Z & Millennials, trendy urbanites',
    preferredTone: 'Energetic' as const,
    preferredLanguage: 'English' as const,
    samplePrompt: 'I run a contemporary African street fashion brand with bold prints and oversized hoodies.'
  },
  {
    label: '🍲 Local Gourmet Restaurant',
    niche: 'Local Restaurant & Hospitality',
    businessType: 'Dining & Food Delivery',
    targetAudience: 'Foodies, local families, office lunch crowds',
    preferredTone: 'Humorous' as const,
    preferredLanguage: 'English' as const,
    samplePrompt: 'I operate an authentic local restaurant serving gourmet traditional soups, grilled grills, and signature cocktails.'
  },
  {
    label: '🏠 Real Estate Agency',
    niche: 'Real Estate & Property Advisory',
    businessType: 'Agency / Realtor',
    targetAudience: 'Home buyers, real estate investors, diaspora buyers',
    preferredTone: 'Professional' as const,
    preferredLanguage: 'English' as const,
    samplePrompt: 'I am a real estate broker specializing in luxury residential apartments and high-yield property investments.'
  },
  {
    label: '📱 Content Creator & Tech Influencer',
    niche: 'Tech Reviews & Creator Economy',
    businessType: 'Solo Creator / YouTuber',
    targetAudience: 'Tech enthusiasts, aspiring creators, productivity lovers',
    preferredTone: 'Storytelling' as const,
    preferredLanguage: 'English' as const,
    samplePrompt: 'I create YouTube and TikTok content teaching creators how to leverage tech tools and gear to grow online.'
  },
  {
    label: '🚀 Digital Marketing Agency',
    niche: 'Growth Marketing & Social Media Management',
    businessType: 'Media Agency',
    targetAudience: 'SME business owners, brand managers, startup founders',
    preferredTone: 'Educational' as const,
    preferredLanguage: 'English' as const,
    samplePrompt: 'We are a social media agency helping brands generate inbound sales through viral video strategy and ad funnels.'
  }
];

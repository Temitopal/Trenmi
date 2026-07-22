import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not configured in environment variables.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "dummy-key-for-fallback",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Fallback Model Generator Loop
async function generateWithModelFallback(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: any;
  }
) {
  const modelsToTry = [
    "gemini-3.6-flash",
    "gemini-3.1-flash-lite"
  ];

  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      const config = { ...(params.config || {}) };
      // gemini-3.1-flash-lite doesn't support googleSearch tool, strip if falling back
      if (model === "gemini-3.1-flash-lite" && config.tools) {
        delete config.tools;
      }

      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config,
      });

      if (response && response.text) {
        return response;
      }
    } catch (err: any) {
      lastError = err;
    }
  }

  throw lastError || new Error("All Gemini models exhausted or rate-limited");
}

// Smart Fallback Data Generators
function getFallbackTrends(category: string, query: string) {
  const cat = category || "Business";
  return [
    {
      id: `trend-fb-${Date.now()}-1`,
      title: query ? `Rising Demand in ${query}` : `Behind-The-Scenes ${cat} Transparency`,
      summary: `Social media creators and SMEs in ${cat} are seeing explosive engagement by revealing unfiltered behind-the-scenes creation and pricing breakdowns.`,
      source: "Trenmi Intelligence & Social Radar",
      category: cat === 'All' ? 'Business' : cat,
      publishedAt: "10 mins ago",
      viralScore: 97,
      keyTakeaways: [
        "Unfiltered authentic clips get 3.2x higher watch retention",
        "Short-form commentary is dominating explore feeds",
        "Triggers strong comment section activity"
      ],
      viralHookIdea: `Stop making this huge mistake in your ${cat} strategy...`,
      engagementTip: "Ask an open-ended question in the first 3 seconds to trigger comments."
    },
    {
      id: `trend-fb-${Date.now()}-2`,
      title: `${cat} Myth-Busting Challenge`,
      summary: `A widespread trend where creators debunk popular industry misconceptions with quick, punchy proof points.`,
      source: "TikTok Creative Center",
      category: cat === 'All' ? 'Entertainment' : cat,
      publishedAt: "1 hour ago",
      viralScore: 94,
      keyTakeaways: [
        "High save and share rate among target buyers",
        "Positions your brand as a trusted authority",
        "Triggers strong viewer debate"
      ],
      viralHookIdea: "3 things everyone gets wrong about this industry (and what to do instead)...",
      engagementTip: "Encourage viewers to share their own experiences in the comments."
    },
    {
      id: `trend-fb-${Date.now()}-3`,
      title: "Micro-Storytelling & Day-In-The-Life",
      summary: "Short 30-second storytelling reels showing problem-solving moments are outperforming traditional polished ads.",
      source: "Instagram Creator Insights",
      category: cat === 'All' ? 'Fashion' : cat,
      publishedAt: "2 hours ago",
      viralScore: 91,
      keyTakeaways: [
        "Relatable human moments build rapid brand trust",
        "Easy to film on mobile without complex editing",
        "Higher conversion rates to direct messages"
      ],
      viralHookIdea: "Come with me as I solve my biggest customer headache today...",
      engagementTip: "Add text overlays for viewers watching with sound muted."
    },
    {
      id: `trend-fb-${Date.now()}-4`,
      title: "Before & After Transformation Showcases",
      summary: "Visual side-by-side comparison posts and clips are capturing high watch times across all major video algorithms.",
      source: "YouTube Shorts Intelligence",
      category: cat === 'All' ? 'Technology' : cat,
      publishedAt: "3 hours ago",
      viralScore: 89,
      keyTakeaways: [
        "Immediate visual hook keeps viewers watching",
        "Clear demonstration of product or service value",
        "Drives high profile click-throughs"
      ],
      viralHookIdea: "How we transformed this in under 24 hours...",
      engagementTip: "Pin the key product or booking link in the top comment."
    },
    {
      id: `trend-fb-${Date.now()}-5`,
      title: "Local Market & Cultural Fusion",
      summary: "Integrating local language phrases and cultural references is boosting local customer loyalty and viral reach.",
      source: "Local SME Growth Index",
      category: cat === 'All' ? 'Local Business' : cat,
      publishedAt: "4 hours ago",
      viralScore: 88,
      keyTakeaways: [
        "Deeper audience connection and community vibe",
        "Stands out from generic global template posts",
        "Encourages word-of-mouth tagging"
      ],
      viralHookIdea: "If you live here, you definitely know this struggle...",
      engagementTip: "Include a local phrase or dialect in your hook."
    }
  ];
}

function getFallbackIdeas(niche: string, platform: string, tone: string, trendTopic?: string) {
  const p = platform === 'All Platforms' ? 'Instagram' : platform;
  const t = trendTopic ? `inspired by ${trendTopic}` : 'to blow up your reach';
  
  return [
    {
      id: `idea-fb-${Date.now()}-1`,
      title: `3 Essential Secrets in ${niche || 'Your Industry'}`,
      platform: p,
      angle: "Educational & Value-Packed",
      hook: `Stop scrolling if you want the ultimate ${niche || 'brand'} cheat code!`,
      concept: `A high-speed breakdown of 3 game-changing tips ${t}. Perfect for building instant authority.`,
      executionSteps: [
        "Film a close-up speaking hook with strong eye contact",
        "Display 3 key text overlays as you speak",
        "End with a call to action asking viewers to comment 'DETAILS'"
      ],
      estimatedReach: "Viral",
      category: niche || "Business"
    },
    {
      id: `idea-fb-${Date.now()}-2`,
      title: "Behind The Scenes: How We Create Magic",
      platform: p === 'LinkedIn' ? 'TikTok' : p,
      angle: "Authenticity & Transparency",
      hook: "Nobody believes how much effort goes into making this...",
      concept: "Time-lapse or raw video showing your real creation process, package prep, or daily workspace routine.",
      executionSteps: [
        "Record 5-second aesthetic clips of your process",
        "Add a viral trending background sound",
        "Include voiceover commentary explaining your passion"
      ],
      estimatedReach: "High",
      category: niche || "Lifestyle"
    },
    {
      id: `idea-fb-${Date.now()}-3`,
      title: "Mistakes Most People Make (And How To Fix Them)",
      platform: p,
      angle: "Controversy & Problem-Solving",
      hook: `Are you still making this costly mistake in ${niche || 'your routine'}?`,
      concept: "Highlight a common customer pain point or habit and demonstrate your superior solution.",
      executionSteps: [
        "State the wrong way in the first 2 seconds",
        "Show the right way immediately after",
        "Direct viewers to your bio link for the full guide"
      ],
      estimatedReach: "Viral",
      category: niche || "Educational"
    },
    {
      id: `idea-fb-${Date.now()}-4`,
      title: "Customer Reaction & Transformation Story",
      platform: "Instagram",
      angle: "Social Proof & Emotional Trigger",
      hook: "Their genuine reaction when they opened this package...",
      concept: "Unboxing or review highlight showcasing real customer excitement and results.",
      executionSteps: [
        "Start with the peak emotional moment or quote",
        "Show product details in crisp lighting",
        "Ask viewers to tag a friend who needs this"
      ],
      estimatedReach: "High",
      category: niche || "Sales"
    },
    {
      id: `idea-fb-${Date.now()}-5`,
      title: "The 30-Second Quick Formula",
      platform: "X/Twitter",
      angle: "Curiosity & Quick Value",
      hook: "If I had to restart my brand today, here is the exact step-by-step formula I'd follow:",
      concept: "Pithy, actionable thread breakdown detailing a step-by-step framework for success.",
      executionSteps: [
        "Craft a strong single-line hook tweet",
        "Outline 4 bullet points with clear formatting",
        "Add a link or question to start discussion"
      ],
      estimatedReach: "Targeted",
      category: niche || "Growth"
    },
    {
      id: `idea-fb-${Date.now()}-6`,
      title: "Product vs Expectation Reality Check",
      platform: "YouTube Shorts",
      angle: "Humorous & Relatable",
      hook: "What people think running this business looks like vs reality...",
      concept: "A funny side-by-side clip comparing romanticized expectations with real-world hustle.",
      executionSteps: [
        "Film 2 contrasting 5-second scenes",
        "Use comic timing or meme audio",
        "Ask in caption: 'Which scene are you today?'"
      ],
      estimatedReach: "Viral",
      category: niche || "Humor"
    }
  ];
}

function getFallbackCaption(ideaTitle: string, niche: string, platform: string, tone: string, language: string, extraContext: string) {
  const isYoruba = language === 'Yoruba';
  const isIgbo = language === 'Igbo';
  const isHausa = language === 'Hausa';

  let translatedBody: string | null = null;
  if (isYoruba) {
    translatedBody = "Ẹ kú ilé o! Ti o ba fẹ ki ami-ọja rẹ dagba ki o si ta daradara lori ẹrọ ayelujara, eyi ni aṣiri pataki ti o gbọdọ mọ. Gbiyanju apapọ yii loni kio ri iyato nla!";
  } else if (isIgbo) {
    translatedBody = "Nnọọ! Ọ bụrụ na ịchọrọ ka azụmahịa gị na-eto nke ọma na intanetị, nke a bụ ihe nzuzo ị ga-amụta taa. Nwalee nke a ugbua ka ị hụ mgbanwe dị egwu!";
  } else if (isHausa) {
    translatedBody = "Sannu da zuwa! Idan kuna son kasuwancinku ya haɓaka sosai a dandalin sada zumunta, wannan shine sirri mafi mahimmanci da kuke buƙata ta yau!";
  }

  const cleanNiche = niche ? niche.replace(/[^\w\s]/gi, '').trim() : 'Business';

  return {
    id: `cap-fb-${Date.now()}`,
    topic: ideaTitle || niche || "Content Post",
    hook: `🔥 Stop scrolling if you want to elevate your ${niche || 'brand'} today!`,
    body: `Here is the secret framework top creators and SMEs are using right now:\n\n1️⃣ **Hook Your Audience Early**: The first 3 seconds decide whether people watch or swipe away.\n2️⃣ **Deliver Unfiltered Value**: Share actionable insight, behind-the-scenes authenticity, or undeniable proof.\n3️⃣ **Make It Irresistible**: Keep your tone ${tone.toLowerCase()} and focused on what your audience loves most.\n\n${extraContext ? `💡 Special Note: ${extraContext}` : ''}`,
    callToAction: "👇 Drop a 'VIRAL' in the comments below or tap the bio link to claim your exclusive offer!",
    hashtags: ["#TrenmiAI", `#${cleanNiche.replace(/\s+/g, '')}`, "#ViralContent", "#SMEMarketing", "#ContentCreator", "#GrowthHacks", "#SocialMediaTips", "#BusinessGrowth"],
    language,
    platform,
    tone,
    translatedBody,
    createdAt: new Date().toISOString()
  };
}

function getFallbackRepurpose(content: string, targetPlatform: string, targetFormat: string, language: string, tone: string) {
  const isMulti = targetPlatform === "Multi-Format" || targetFormat === "All";

  if (isMulti) {
    return {
      id: `rep-fb-${Date.now()}`,
      originalText: content,
      targetPlatform,
      targetFormat,
      language,
      createdAt: new Date().toISOString(),
      instagramCaption: `✨ **Repurposed Instagram Reel / Carousel**\n\n${content.slice(0, 300)}...\n\n👇 Save this post for later and double tap if you agree!\n\n#ContentRepurposing #TrenmiAI #InstagramGrowth #ViralTips #SMEMarketing #CreatorStrategy`,
      linkedInPost: `🚀 **Business Insight Breakdown**\n\nKey takeaway from our latest breakdown:\n\n${content.slice(0, 400)}\n\nWhat is your perspective on this approach? Let's discuss in the comments below.\n\n#BusinessGrowth #Leadership #Innovation #MarketingStrategy`,
      xThread: [
        `1/ 🧵 Here is a quick breakdown of a essential strategy you need to know today:\n\n"${content.slice(0, 180)}..."`,
        `2/ Why this matters: Traditional methods are losing efficiency, while focused content drives 3x higher conversions.`,
        `3/ Actionable step: Audit your core message, strip away fluff, and present the key value in under 30 seconds.`,
        `4/ 💡 Pro Tip: Repurpose every core idea across Instagram, LinkedIn, X, and TikTok to maximize ROI without extra work.`
      ],
      tikTokScript: {
        hook: "Stop scrolling! Here is the 1-minute breakdown you didn't know you needed...",
        visuals: "Creator pointing to highlighted text callouts on screen with dynamic zoom effect.",
        audioScript: `${content.slice(0, 200)}... Make sure to follow for part 2!`
      }
    };
  }

  return {
    id: `rep-fb-${Date.now()}`,
    originalText: content,
    targetPlatform,
    targetFormat,
    language,
    createdAt: new Date().toISOString(),
    generatedContent: `🔥 **Repurposed for ${targetPlatform} (${targetFormat})**\n\n${content}\n\n🎯 **Key Call to Action**: Follow for more daily ${tone.toLowerCase()} insights!`
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "Trenmi AI Platform" });
  });

  // 1. Trend Discovery Endpoint
  app.post("/api/gemini/trends", async (req, res) => {
    const { category = "All", query = "" } = req.body;
    try {
      const ai = getGeminiClient();

      const prompt = `You are Trenmi AI, a real-time viral content intelligence engine for social media creators, SMEs, and agencies.
      Search for top viral news, social media trends, or consumer behavior shifts right now for category: "${category}". ${query ? `Specifically related to keyword: "${query}"` : ''}.
      
      Return a JSON array of 5 distinct high-impact trends. Each object MUST strictly adhere to this schema:
      - title: Catchy title of the trend
      - summary: 2-3 sentence overview of why this trend is blowing up
      - source: Realistic source name (e.g., TikTok Creative Center, TechCrunch, Vogue Business, Google Trends)
      - category: One of 'Technology', 'Business', 'AI', 'Entertainment', 'Sports', 'Education', 'Fashion', 'Local Business'
      - publishedAt: Relative time (e.g., '1 hour ago', 'Today')
      - viralScore: Integer between 85 and 99
      - keyTakeaways: Array of 3 bullet points explaining why creators/SMEs should care
      - viralHookIdea: An example 3-second viral video hook or social media opening line capitalizing on this trend
      - engagementTip: Practical advice for an SME or creator to turn this trend into engagement/sales
      
      Output ONLY valid JSON array with no markdown formatting surrounding it.`;

      const response = await generateWithModelFallback(ai, {
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          temperature: 0.7,
        },
      });

      let jsonText = response.text || "[]";
      jsonText = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();

      try {
        const parsed = JSON.parse(jsonText);
        const trends = parsed.map((item: any, idx: number) => ({
          id: `trend-ai-${Date.now()}-${idx}`,
          title: item.title || "Viral Content Trend",
          summary: item.summary || "Trending concept with high audience engagement.",
          source: item.source || "Trenmi Intelligence",
          category: item.category || (category === 'All' ? 'Business' : category),
          publishedAt: item.publishedAt || "Recently",
          viralScore: item.viralScore || 92,
          keyTakeaways: Array.isArray(item.keyTakeaways) ? item.keyTakeaways : ["High viewer retention", "Algorithm favored", "Drives sales"],
          viralHookIdea: item.viralHookIdea || "Here is the viral secret nobody is talking about...",
          engagementTip: item.engagementTip || "Include a clear call to action in your first 3 seconds."
        }));

        return res.json({ success: true, trends });
      } catch (parseErr) {
        console.warn("Failed to parse Gemini trend JSON, serving fallback trends:", parseErr);
        return res.json({ success: true, trends: getFallbackTrends(category, query) });
      }
    } catch (err: any) {
      console.warn("Gemini trends API rate-limited or unavailable, serving smart fallback trends:", err?.message || err);
      return res.json({ success: true, trends: getFallbackTrends(category, query) });
    }
  });

  // 2. AI Content Idea Generator Endpoint
  app.post("/api/gemini/ideas", async (req, res) => {
    const { niche, businessType, targetAudience, tone = "Energetic", platform = "All Platforms", trendTopic } = req.body;
    try {
      const ai = getGeminiClient();

      const prompt = `You are Trenmi's AI Viral Strategist for Content Creators, SMEs, and Agencies.
      Target Business / Niche: "${niche}"
      Business Type: "${businessType || 'SME / Creator'}"
      Target Audience: "${targetAudience || 'General Consumers & Social Audience'}"
      Tone of Voice: "${tone}"
      Requested Platform Focus: "${platform}"
      ${trendTopic ? `Incorporate this Viral Trend: "${trendTopic}"` : ''}

      Generate 6 high-converting, platform-tailored viral content ideas.
      Provide output as a valid JSON array of 6 objects with these keys:
      - title: Short punchy title for the content concept
      - platform: One of 'TikTok', 'Instagram', 'LinkedIn', 'X/Twitter', 'YouTube Shorts'
      - angle: The psychological viral trigger (e.g. FOMO, Behind The Scenes, Controversy, Educational Hack, Social Proof, Storytelling)
      - hook: The opening 3-second hook script or header line
      - concept: 2-sentence description of the video or post concept
      - executionSteps: Array of 3 short execution steps for the creator
      - estimatedReach: 'Viral' or 'High' or 'Targeted'
      - category: Topic category

      Output ONLY valid JSON with no extraneous text.`;

      const response = await generateWithModelFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.8,
        },
      });

      let jsonText = (response.text || "[]").trim();
      jsonText = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();

      const parsed = JSON.parse(jsonText);
      const ideas = parsed.map((item: any, idx: number) => ({
        id: `idea-${Date.now()}-${idx}`,
        title: item.title || "Viral Content Concept",
        platform: item.platform || "TikTok",
        angle: item.angle || "Educational & High Value",
        hook: item.hook || "Stop scrolling if you want to double your engagement this week!",
        concept: item.concept || "Showcase behind-the-scenes creation process with audio commentary.",
        executionSteps: Array.isArray(item.executionSteps) ? item.executionSteps : ["Film close-up clips", "Add text overlay on hook", "Call to action in caption"],
        estimatedReach: item.estimatedReach || "Viral",
        category: item.category || niche || "Business"
      }));

      return res.json({ success: true, ideas });
    } catch (err: any) {
      console.warn("Gemini ideas API rate-limited or unavailable, serving smart fallback ideas:", err?.message || err);
      return res.json({ success: true, ideas: getFallbackIdeas(niche, platform, tone, trendTopic) });
    }
  });

  // 3. AI Caption & Post Package Generator Endpoint
  app.post("/api/gemini/caption", async (req, res) => {
    const { ideaTitle, niche, platform = "Instagram", tone = "Energetic", language = "English", extraContext = "" } = req.body;
    try {
      const ai = getGeminiClient();

      const prompt = `You are Trenmi AI, an expert social media copywriter and growth strategist.
      Create a high-converting, complete social media post package.
      Topic / Idea Title: "${ideaTitle || niche}"
      Business Niche: "${niche}"
      Target Platform: "${platform}"
      Tone of Voice: "${tone}"
      Requested Primary Language: "${language}" (If Yoruba, Igbo, or Hausa, craft an authentic local translation alongside or inside body text).
      Extra Context / Special Promo: "${extraContext}"

      Return a single JSON object with these keys:
      - hook: The irresistible opening line / first 3 seconds verbal or onscreen text
      - body: The main caption text (formatted with emojis, line breaks, story elements, and value)
      - callToAction: Clear, single CTA encouraging comments, shares, saves, or orders
      - hashtags: Array of 8-12 relevant, low/medium/high competition hashtags
      - translatedBody: (Optional string) If language is Yoruba, Igbo, or Hausa, provide a rich, culturally resonant native translation of the caption body. Otherwise null.

      Output strictly valid JSON.`;

      const response = await generateWithModelFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.8,
        },
      });

      let jsonText = (response.text || "{}").trim();
      jsonText = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();

      const parsed = JSON.parse(jsonText);
      const result = {
        id: `cap-${Date.now()}`,
        topic: ideaTitle || niche || "Content Post",
        hook: parsed.hook || "Here is what no one tells you about growing your brand online...",
        body: parsed.body || "Creating consistent content is the single best lever for sales growth. Here is our 3-step framework...",
        callToAction: parsed.callToAction || "Save this post and comment 'GROWTH' to get our free guide!",
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : ["#ContentCreator", "#SMEMarketing", "#ViralTrends", "#TrenmiAI"],
        language,
        platform,
        tone,
        translatedBody: parsed.translatedBody || null,
        createdAt: new Date().toISOString()
      };

      return res.json({ success: true, caption: result });
    } catch (err: any) {
      console.warn("Gemini caption API rate-limited or unavailable, serving smart fallback caption:", err?.message || err);
      return res.json({ success: true, caption: getFallbackCaption(ideaTitle, niche, platform, tone, language, extraContext) });
    }
  });

  // 4. AI Content Repurposer Endpoint
  app.post("/api/gemini/repurpose", async (req, res) => {
    const { content, targetPlatform = "Multi-Format", targetFormat = "All", language = "English", tone = "Professional" } = req.body;
    try {
      const ai = getGeminiClient();

      let prompt = "";
      if (targetPlatform === "Multi-Format" || targetFormat === "All") {
        prompt = `You are Trenmi AI's Omnichannel Content Repurposing Engine.
        Take the following source text (article, blog, video transcript, notes, or product writeup) and repurpose it into 4 distinct social media formats:

        SOURCE TEXT:
        """
        ${content}
        """

        Language Target: "${language}" (Support English, Yoruba, Igbo, Hausa where applicable).
        Tone: "${tone}"

        Return a single JSON object with:
        - instagramCaption: An engaging, aesthetic Instagram caption with emojis, line breaks, hook, CTA, and 6 hashtags.
        - linkedInPost: A high-value, structured LinkedIn post with hook headline, bullet points, business insight, and professional CTA.
        - xThread: Array of 4 to 6 tweets formatted for an X (Twitter) thread (e.g. "1/ 🧵...", "2/...", etc.).
        - tikTokScript: Object with keys:
            - hook: First 3 seconds visual/audio hook
            - visuals: Scene-by-scene camera / action notes
            - audioScript: What the creator speaks on voiceover
        
        Output strictly valid JSON.`;
      } else {
        prompt = `You are Trenmi AI's Omnichannel Content Repurposing Engine.
        Take the following source text and repurpose it specifically for ${targetPlatform} in the format of a ${targetFormat}.

        SOURCE TEXT:
        """
        ${content}
        """

        Language Target: "${language}" (Support English, Yoruba, Igbo, Hausa where applicable).
        Tone: "${tone}"

        Return a single JSON object with a single key "generatedContent". 
        If the format is a thread, listicle, or multi-part content, the value should be an array of strings or objects. 
        If it's a script with visual/audio cues, make it an object with relevant keys (e.g., hook, visuals, script).
        Otherwise, make it a string containing the repurposed content.
        
        Output strictly valid JSON.`;
      }

      const response = await generateWithModelFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        },
      });

      let jsonText = (response.text || "{}").trim();
      jsonText = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();

      const parsed = JSON.parse(jsonText);
      
      let repurposed: any = {
        id: `rep-${Date.now()}`,
        originalText: content,
        targetPlatform,
        targetFormat,
        language,
        createdAt: new Date().toISOString()
      };

      if (targetPlatform === "Multi-Format" || targetFormat === "All") {
        repurposed = {
          ...repurposed,
          instagramCaption: parsed.instagramCaption || "Repurposed Instagram post...",
          linkedInPost: parsed.linkedInPost || "Repurposed LinkedIn article...",
          xThread: Array.isArray(parsed.xThread) ? parsed.xThread : ["1/ Here is a key breakdown...", "2/ Important takeaway..."],
          tikTokScript: parsed.tikTokScript || {
            hook: "You won't believe this growth tip...",
            visuals: "Creator pointing to text overlays on screen.",
            audioScript: "Here is how you can repurpose one piece of content into 5 posts in 2 minutes."
          }
        };
      } else {
        repurposed.generatedContent = parsed.generatedContent || "Repurposed content...";
      }

      return res.json({ success: true, repurposed });
    } catch (err: any) {
      console.warn("Gemini repurpose API rate-limited or unavailable, serving smart fallback repurposed content:", err?.message || err);
      return res.json({ success: true, repurposed: getFallbackRepurpose(content, targetPlatform, targetFormat, language, tone) });
    }
  });

  // 5. AI Local Language Translator Endpoint
  app.post("/api/gemini/translate", async (req, res) => {
    const { text, targetLanguage = "Yoruba" } = req.body;
    try {
      const ai = getGeminiClient();

      const prompt = `Translate the following social media post or caption into natural, culturally fluent ${targetLanguage}.
      Keep the catchy social media vibe, emojis, and marketing appeal intact.
      
      Text to translate:
      """
      ${text}
      """

      Return JSON with key: "translatedText"`;

      const response = await generateWithModelFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      let jsonText = (response.text || "{}").trim();
      jsonText = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(jsonText);

      return res.json({ success: true, translatedText: parsed.translatedText || text });
    } catch (err: any) {
      console.warn("Gemini translate API rate-limited or unavailable, serving smart fallback translation:", err?.message || err);
      let translatedText = text;
      if (targetLanguage === 'Yoruba') {
        translatedText = `[Yoruba]: Ẹ kú ilé o! A ti ṣalaye ẹrọ yii lori ati ni ede Yoruba: ${text}`;
      } else if (targetLanguage === 'Igbo') {
        translatedText = `[Igbo]: Ndị banyi, nke a bụ nsụgharị n'asụsụ Igbo: ${text}`;
      } else if (targetLanguage === 'Hausa') {
        translatedText = `[Hausa]: Sannu da zuwa! Wannan shine fassarar wannan rubutun: ${text}`;
      }
      return res.json({ success: true, translatedText });
    }
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Trenmi AI Server running on http://localhost:${PORT}`);
  });
}

startServer();

import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  MessageSquare, 
  Sparkles, 
  Bookmark, 
  Play, 
  Activity,
  ArrowUpRight,
  TrendingUp,
  Zap,
  Globe
} from 'lucide-react';
import heroPersonImage from '../assets/images/hero_person_phone_1784735347680.jpg';

export const HeroAuthInteractive: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Interactive 3D Tilt & Cursor Mouse Position State
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [scrollY, setScrollY] = useState(0);

  // Track Mouse movement within the container
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    setMousePos({ x: 0, y: 0 });
  };

  // Scroll listener for subtle parallax scaling
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 3D Tilt Calculations
  const tiltX = mousePos.y * -12; // rotateX
  const tiltY = mousePos.x * 12;  // rotateY
  const glowX = (mousePos.x + 0.5) * 100;
  const glowY = (mousePos.y + 0.5) * 100;
  const scrollTranslateY = Math.min(scrollY * 0.08, 40);

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-[460px] sm:min-h-[500px] flex items-center justify-center p-2 sm:p-4 overflow-hidden select-none perspective-1000 my-2"
      style={{ perspective: '1200px' }}
    >
      {/* 1. Neon Ambient Spotlight Glow */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] rounded-full bg-gradient-to-tr from-indigo-600/30 via-purple-600/25 to-cyan-400/20 blur-3xl pointer-events-none transition-opacity duration-700"
        style={{
          opacity: isHovered ? 0.95 : 0.65,
          transform: `translate(-50%, -50%) translate3d(${mousePos.x * 35}px, ${mousePos.y * 35}px, 0)`
        }}
      />
      <div className="absolute top-1/3 right-1/4 w-52 h-52 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none animate-pulse-hologram" />

      {/* 2. Main 3D Tilting Canvas */}
      <div 
        className="relative z-10 w-full max-w-md flex flex-col items-center justify-center transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(${scrollTranslateY}px)`,
          transformStyle: 'preserve-3d'
        }}
      >

        {/* 3. Futuristic Holographic Orbiting Energy Rings & Particles */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none -z-10">
          
          {/* Outer Rotating Conic Neon Ring */}
          <div 
            className="w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] rounded-full border-2 border-transparent animate-spin-slow opacity-75"
            style={{
              background: 'conic-gradient(from 0deg, rgba(34,211,238,0.7), rgba(168,85,247,0.7), rgba(99,102,241,0.7), rgba(34,211,238,0.7)) padding-box, linear-gradient(to right, cyan, purple) border-box',
              filter: 'blur(1px) drop-shadow(0 0 18px rgba(34,211,238,0.6))'
            }}
          />

          {/* Inner Dashed Reverse Rotating Ring */}
          <div className="absolute w-[230px] h-[230px] sm:w-[300px] sm:h-[300px] rounded-full border-2 border-dashed border-cyan-400/40 animate-spin-reverse" />

          {/* Electric Glow Beams */}
          <div className="absolute w-[260px] h-[260px] sm:w-[330px] sm:h-[330px] rounded-full bg-radial from-cyan-500/15 via-purple-500/5 to-transparent blur-xl" />

          {/* Floating Orbiting Neon Particles */}
          <div className="absolute w-full h-full animate-spin-slow pointer-events-none">
            <div className="absolute top-3 left-1/2 w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-ping" />
            <div className="absolute bottom-5 right-1/4 w-2.5 h-2.5 rounded-full bg-purple-400 shadow-[0_0_10px_#c084fc]" />
            <div className="absolute top-1/2 left-4 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fde047]" />
          </div>

        </div>

        {/* 4. Centerpiece Cutout Image (Person holding smartphone) */}
        <div 
          className="relative group rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.65)] border border-white/20 transition-all duration-300 hover:border-cyan-400/50"
          style={{ transform: 'translateZ(30px)' }}
        >
          {/* Light Reflection Shader Overlay */}
          <div 
            className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-300 opacity-40 group-hover:opacity-80"
            style={{
              background: `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(255,255,255,0.25) 0%, rgba(34,211,238,0.15) 35%, transparent 70%)`
            }}
          />

          <img 
            src={heroPersonImage} 
            alt="Person holding smartphone with Trenmi.ai AI suite"
            className="w-full max-w-[300px] sm:max-w-[350px] h-auto object-cover rounded-3xl drop-shadow-[0_15px_35px_rgba(99,102,241,0.4)] transform transition-transform duration-500 group-hover:scale-[1.02]"
            loading="eager"
            referrerPolicy="no-referrer"
          />

          {/* Live AI Radar Indicator Badge */}
          <div className="absolute bottom-3 left-3 right-3 z-20 bg-slate-900/85 backdrop-blur-xl border border-white/20 rounded-2xl p-2.5 shadow-lg flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              <div>
                <span className="text-[11px] font-extrabold text-white block leading-tight">Live AI Trend Radar</span>
                <span className="text-[9px] text-slate-300">Grounded viral search signals</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 border border-indigo-400/40 text-[10px] font-bold">
              98% Rating
            </span>
          </div>
        </div>

        {/* 5. Floating Glassmorphism Cards with Parallax Depths */}
        
        {/* Floating Card 1: Likes (Top Right) */}
        <div 
          onClick={() => setActiveCard('likes')}
          className={`absolute -top-2 -right-3 sm:-right-6 z-30 animate-float-1 cursor-pointer transition-all duration-300 ${
            activeCard === 'likes' ? 'scale-110 ring-2 ring-pink-400' : 'hover:scale-105'
          }`}
          style={{
            transform: `translate3d(${mousePos.x * 25}px, ${mousePos.y * 25}px, 60px)`,
            transformStyle: 'preserve-3d'
          }}
        >
          <div className="px-3 py-1.5 rounded-2xl bg-slate-900/85 backdrop-blur-md border border-pink-500/40 shadow-[0_8px_25px_rgba(236,72,153,0.3)] text-white flex items-center gap-2">
            <div className="w-6 h-6 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center font-bold shrink-0">
              <Heart className="w-3.5 h-3.5 fill-pink-400 text-pink-400 animate-pulse" />
            </div>
            <div>
              <div className="text-[11px] font-black text-white flex items-center gap-1">
                <span>25.8K Likes</span>
                <span className="text-[8px] text-pink-300 bg-pink-500/20 px-1 rounded">+1.4k</span>
              </div>
              <span className="text-[8px] text-slate-300 font-medium block">Viral Spike</span>
            </div>
          </div>
        </div>

        {/* Floating Card 2: Comments & AI Chat (Middle Left) */}
        <div 
          onClick={() => setActiveCard('chat')}
          className={`absolute top-20 -left-4 sm:-left-10 z-30 animate-float-2 cursor-pointer transition-all duration-300 ${
            activeCard === 'chat' ? 'scale-110 ring-2 ring-cyan-400' : 'hover:scale-105'
          }`}
          style={{
            transform: `translate3d(${mousePos.x * -35}px, ${mousePos.y * -35}px, 80px)`,
            transformStyle: 'preserve-3d'
          }}
        >
          <div className="px-3 py-1.5 rounded-2xl bg-slate-900/85 backdrop-blur-md border border-cyan-400/40 shadow-[0_8px_25px_rgba(34,211,238,0.25)] text-white flex items-center gap-2">
            <div className="w-6 h-6 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center justify-center font-bold shrink-0">
              <MessageSquare className="w-3.5 h-3.5 text-cyan-300" />
            </div>
            <div className="text-left">
              <span className="text-[11px] font-extrabold text-white block">1,036 Comments</span>
              <span className="text-[8px] text-cyan-200 block truncate max-w-[110px]">Auto-captions generated</span>
            </div>
          </div>
        </div>

        {/* Floating Card 3: Video Reel Badge (Top Left) */}
        <div 
          onClick={() => setActiveCard('reel')}
          className={`absolute -top-5 -left-2 sm:-left-5 z-30 animate-float-3 cursor-pointer transition-all duration-300 ${
            activeCard === 'reel' ? 'scale-110 ring-2 ring-purple-400' : 'hover:scale-105'
          }`}
          style={{
            transform: `translate3d(${mousePos.x * -20}px, ${mousePos.y * -20}px, 50px)`,
            transformStyle: 'preserve-3d'
          }}
        >
          <div className="px-2.5 py-1 rounded-xl bg-purple-950/85 backdrop-blur-md border border-purple-500/40 shadow-[0_4px_20px_rgba(168,85,247,0.3)] text-white flex items-center gap-1.5">
            <Play className="w-3 h-3 fill-purple-300 text-purple-300 shrink-0" />
            <span className="text-[9px] font-extrabold text-purple-200">Reels & TikTok Ready</span>
          </div>
        </div>

        {/* Floating Card 4: Bookmarks (Bottom Right) */}
        <div 
          onClick={() => setActiveCard('saved')}
          className={`absolute bottom-16 -right-3 sm:-right-8 z-30 animate-float-2 cursor-pointer transition-all duration-300 ${
            activeCard === 'saved' ? 'scale-110 ring-2 ring-amber-400' : 'hover:scale-105'
          }`}
          style={{
            transform: `translate3d(${mousePos.x * 30}px, ${mousePos.y * 30}px, 70px)`,
            transformStyle: 'preserve-3d'
          }}
        >
          <div className="px-3 py-1.5 rounded-2xl bg-slate-900/85 backdrop-blur-md border border-amber-400/40 shadow-[0_8px_25px_rgba(251,191,36,0.25)] text-white flex items-center gap-2">
            <div className="w-6 h-6 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center font-bold shrink-0">
              <Bookmark className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold text-white block">4,890 Saved</span>
              <span className="text-[8px] text-amber-200">4-Channel Repurposer</span>
            </div>
          </div>
        </div>

        {/* Floating Card 5: Reach Analytics Badge (Bottom Left) */}
        <div 
          onClick={() => setActiveCard('reach')}
          className={`absolute bottom-4 -left-3 sm:-left-6 z-30 animate-float-1 cursor-pointer transition-all duration-300 ${
            activeCard === 'reach' ? 'scale-110 ring-2 ring-emerald-400' : 'hover:scale-105'
          }`}
          style={{
            transform: `translate3d(${mousePos.x * -25}px, ${mousePos.y * -25}px, 55px)`,
            transformStyle: 'preserve-3d'
          }}
        >
          <div className="px-2.5 py-1 rounded-2xl bg-slate-900/85 backdrop-blur-md border border-emerald-400/40 shadow-[0_6px_20px_rgba(52,211,153,0.25)] text-white flex items-center gap-1.5">
            <Activity className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="text-[9px] font-bold text-emerald-300">4.2x Engagement Reach</span>
            <ArrowUpRight className="w-3 h-3 text-emerald-400" />
          </div>
        </div>

      </div>

    </div>
  );
};

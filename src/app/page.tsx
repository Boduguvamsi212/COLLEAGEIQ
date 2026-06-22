'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Compass,
  GitCompare,
  Award,
  HelpCircle,
  GraduationCap,
  TrendingUp,
  MapPin,
  Star
} from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/colleges?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/colleges');
    }
  };

  const categories = [
    { name: 'IITs & NITs', type: 'IIT,NIT', count: '100+ Colleges', color: 'from-violet-500/20 to-purple-500/10 border-violet-500/30 text-violet-400' },
    { name: 'Medical / AIIMS', type: 'Central,Private', count: '50+ Colleges', color: 'from-teal-500/20 to-emerald-500/10 border-teal-500/30 text-teal-400' },
    { name: 'Business Schools', type: 'Central', count: '40+ Business Schools', color: 'from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-400' },
    { name: 'Top Private Universities', type: 'Private', count: '200+ Colleges', color: 'from-pink-500/20 to-rose-500/10 border-pink-500/30 text-pink-400' },
  ];

  const features = [
    {
      title: 'Smart Search & Filter',
      desc: 'Browse college directories and filter instantly by course type, tuition fees, location, and global ratings.',
      icon: Compass,
      href: '/colleges',
      color: 'text-violet-400 bg-violet-500/10',
    },
    {
      title: 'Side-by-Side Compare',
      desc: 'Compare up to 3 colleges simultaneously across detailed matrices: fees, placement statistics, and ratings.',
      icon: GitCompare,
      href: '/compare',
      color: 'text-teal-400 bg-teal-500/10',
    },
    {
      title: 'Cutoff Predictor Tool',
      desc: 'Predict your admission probabilities based on competitive exam ranks (JEE Main/Advanced, NEET, CAT, BITSAT).',
      icon: Award,
      href: '/predictor',
      color: 'text-amber-400 bg-amber-500/10',
    },
    {
      title: 'Active Q&A Community',
      desc: 'Ask, answer, and discuss academic life, hostel accommodations, and recruiter details with students and alumni.',
      icon: HelpCircle,
      href: '/discussions',
      color: 'text-sky-400 bg-sky-500/10',
    },
  ];

  const statCounters = [
    { value: '7,500+', label: 'Colleges Cataloged' },
    { value: '120,000+', label: 'Verified Placements' },
    { value: '15,000+', label: 'Exam Cutoff Ranks' },
    { value: '45,000+', label: 'Active Q&A Posts' },
  ];

  return (
    <div className="flex flex-col w-full relative">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-24 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-400 border border-violet-500/25 mb-6 animate-pulse">
              <GraduationCap className="h-3.5 w-3.5" />
              The Smartest Path to Your Future University
            </span>
            <h1 className="font-heading text-4xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
              Find Your Dream College.{' '}
              <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-teal-400 bg-clip-text text-transparent">
                Decide with Certainty.
              </span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Analyze fees structure, visual placement reports, check competitive exam cutoff ranks, compare colleges side-by-side, and seek student reviews.
            </p>

            {/* Glowing Search Bar */}
            <form onSubmit={handleSearch} className="mt-10 max-w-2xl mx-auto">
              <div className="relative flex items-center p-1.5 rounded-2xl bg-slate-900/60 border border-white/10 backdrop-blur-xl shadow-2xl focus-within:border-violet-500/50 focus-within:shadow-violet-500/10 transition-all">
                <Search className="absolute left-4 h-5 w-5 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by college name, city, state, or course..."
                  className="w-full bg-transparent pl-12 pr-4 py-3 text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 sm:py-3 text-sm font-semibold text-white shadow-lg hover:from-violet-500 hover:to-indigo-500 transition-all cursor-pointer flex items-center gap-2"
                >
                  <span>Search</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-6 border-y border-white/5 bg-slate-950/20 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {statCounters.map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <span className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-teal-400 to-violet-400 bg-clip-text text-transparent">
                  {stat.value}
                </span>
                <span className="text-xs text-slate-400 mt-1">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Browse by College Category
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Skip search and jump straight into curated groupings based on exam paths and universities.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((cat, idx) => (
              <Link
                key={idx}
                href={`/colleges?type=${cat.type}`}
                className={`flex flex-col p-5 rounded-2xl border bg-gradient-to-br ${cat.color} hover:scale-[1.02] transition-all group`}
              >
                <span className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                  {cat.name}
                </span>
                <span className="text-[11px] text-slate-400 mt-1">{cat.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="py-16 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-xl mx-auto mb-14">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Platform Utilities Built for You
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Access the complete set of planning tools built to remove guesswork out of your college applications.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="glass-card rounded-2xl p-6 flex flex-col items-start h-full">
                  <div className={`p-3 rounded-xl mb-5 ${feat.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-200">{feat.title}</h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed flex-grow">
                    {feat.desc}
                  </p>
                  <Link
                    href={feat.href}
                    className="mt-6 flex items-center text-xs font-semibold text-teal-400 hover:text-teal-300 transition-colors"
                  >
                    Explore Feature &rarr;
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Hero CTA section - Predictor highlight */}
      <section className="py-12 relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl glass-card border border-white/10 p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 bg-gradient-to-r from-indigo-950/20 via-slate-900/60 to-teal-950/20">
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-[40%] h-[100%] glow-orb-2 opacity-30 pointer-events-none" />
            
            <div className="max-w-xl text-left relative z-10">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white leading-tight">
                Wondering where your rank can take you?
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-3 leading-relaxed">
                Take the guesswork out. Punch in your exam scores or ranks, and receive instant statistical odds of admission matching historical cutoffs at IITs, BITS, and AIIMS.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link
                  href="/predictor"
                  className="glow-button rounded-xl bg-teal-400 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-teal-400/20 hover:bg-teal-300 transition-all cursor-pointer"
                >
                  Try Admission Predictor
                </Link>
                <Link
                  href="/compare"
                  className="rounded-xl border border-white/10 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-all cursor-pointer"
                >
                  Compare Specifications
                </Link>
              </div>
            </div>
            
            <div className="flex flex-col gap-3 min-w-[260px] max-w-sm w-full bg-slate-950/60 border border-white/5 rounded-2xl p-5 relative z-10 shadow-2xl">
              <span className="text-[10px] font-bold text-violet-400 uppercase tracking-wider">Predictor Sandbox</span>
              <div className="space-y-3 mt-2 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-slate-400">JEE Advanced Rank 65</span>
                  <span className="font-bold text-emerald-400">95% (IIT Bombay CS)</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-slate-400">NEET Rank 120</span>
                  <span className="font-bold text-teal-400">75% (AIIMS Delhi MBBS)</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400">BITSAT Score 335</span>
                  <span className="font-bold text-emerald-400">90% (BITS Pilani CS)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

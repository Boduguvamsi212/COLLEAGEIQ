'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  User as UserIcon,
  Bookmark,
  GitCompare,
  Trash2,
  ExternalLink,
  Building,
  Star,
  MapPin,
  Calendar,
  Lock,
  Mail,
  GraduationCap
} from 'lucide-react';

interface CollegeMin {
  id: string;
  name: string;
  logoUrl: string | null;
  location: string;
  fees: number;
  rating: number;
  type: string;
}

interface SavedComparison {
  id: string;
  name: string;
  collegeIds: string;
  createdAt: string;
  colleges: Array<{
    id: string;
    name: string;
    logoUrl: string | null;
  }>;
}

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  const [savedColleges, setSavedColleges] = useState<CollegeMin[]>([]);
  const [savedComparisons, setSavedComparisons] = useState<SavedComparison[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);

  const fetchSavedItems = async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/saved');
      if (res.ok) {
        const data = await res.json();
        setSavedColleges(data.savedColleges);
        setSavedComparisons(data.savedComparisons);
      }
    } catch (err) {
      console.error('Error fetching saved items:', err);
    } finally {
      setLoadingItems(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSavedItems();
    } else {
      setLoadingItems(false);
    }
  }, [user]);

  const handleUnsaveCollege = async (collegeId: string, e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collegeId }),
      });
      if (res.ok) {
        setSavedColleges(savedColleges.filter((c) => c.id !== collegeId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComparison = async (compId: string) => {
    try {
      const res = await fetch(`/api/saved?id=${compId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setSavedComparisons(savedComparisons.filter((c) => c.id !== compId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading || loadingItems) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 space-y-6 flex-grow">
        <div className="h-44 animate-pulse bg-white/5 rounded-3xl border border-white/5" />
        <div className="h-64 animate-pulse bg-white/5 rounded-3xl border border-white/5" />
      </div>
    );
  }

  // Not logged in UI
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 flex-grow flex flex-col justify-center items-center text-center space-y-5">
        <div className="p-4 rounded-full bg-violet-500/10 border border-violet-500/25">
          <Lock className="h-10 w-10 text-violet-400" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-white">Private Dashboard</h2>
        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          Please log in or register a new profile from the navigation header to access bookmarks, saved college comparisons, and your forum posting records.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 flex-grow space-y-8">
      {/* Profile Overview Card */}
      <div className="rounded-3xl glass-card border border-white/10 p-6 flex flex-col sm:flex-row items-center gap-6 justify-between bg-gradient-to-r from-slate-900/60 to-violet-950/20">
        <div className="flex items-center gap-4 flex-col sm:flex-row text-center sm:text-left">
          <div className="h-16 w-16 rounded-full bg-violet-600 font-extrabold text-2xl text-white shadow-lg flex items-center justify-center uppercase">
            {user.name.charAt(0)}
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-white">{user.name}</h2>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" />
                {user.email}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Member since {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 text-xs">
          <div className="px-4 py-2 rounded-xl bg-slate-950/60 border border-white/5 text-center flex flex-col min-w-[90px]">
            <span className="text-[10px] text-slate-500 font-bold uppercase">Saved</span>
            <span className="font-extrabold text-lg text-teal-400 mt-0.5">{savedColleges.length}</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-950/60 border border-white/5 text-center flex flex-col min-w-[90px]">
            <span className="text-[10px] text-slate-500 font-bold uppercase">Comparisons</span>
            <span className="font-extrabold text-lg text-violet-400 mt-0.5">{savedComparisons.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Saved Colleges list */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Bookmark className="h-4.5 w-4.5 text-teal-400 fill-teal-400/20" />
            Bookmarked Institutions
          </h3>

          {savedColleges.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedColleges.map((college) => (
                <Link
                  key={college.id}
                  href={`/colleges/${college.id}`}
                  className="glass-card rounded-2xl p-4 flex gap-3.5 border border-white/5 shadow-xl relative group hover:scale-[1.02] transition-all"
                >
                  <div className="h-12 w-12 rounded-xl bg-slate-950 border border-white/5 flex items-center justify-center font-bold text-white uppercase text-sm flex-shrink-0">
                    {college.name.charAt(0)}
                  </div>
                  <div className="space-y-1 pr-6 flex-grow">
                    <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-violet-500/20 border border-violet-500/30 text-violet-300">
                      {college.type}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-white leading-tight group-hover:text-teal-400 transition-colors line-clamp-1">
                      {college.name}
                    </h4>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                      <MapPin className="h-3 w-3" />
                      <span>{college.location}</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => handleUnsaveCollege(college.id, e)}
                    className="absolute top-3 right-3 p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 glass-card rounded-2xl border border-white/5">
              <Building className="h-8 w-8 text-slate-500 mx-auto mb-2" />
              <p className="text-xs text-slate-400">No bookmarked colleges yet.</p>
              <Link
                href="/colleges"
                className="text-xs text-teal-400 hover:underline mt-2 inline-block font-semibold"
              >
                Search Colleges &rarr;
              </Link>
            </div>
          )}
        </div>

        {/* Saved Comparisons list */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <GitCompare className="h-4.5 w-4.5 text-violet-400" />
            Saved Comparisons
          </h3>

          {savedComparisons.length > 0 ? (
            <div className="space-y-3">
              {savedComparisons.map((comp) => {
                const queryList = comp.collegeIds;
                return (
                  <div
                    key={comp.id}
                    className="glass-card rounded-2xl p-4 border border-white/5 shadow-xl flex flex-col justify-between gap-3 text-xs relative"
                  >
                    <div className="space-y-1 pr-6">
                      <h4 className="font-bold text-slate-200 leading-snug">{comp.name}</h4>
                      <p className="text-[10px] text-slate-500">
                        {new Date(comp.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Compared colleges names list */}
                    <div className="space-y-1">
                      {comp.colleges.map((c) => (
                        <div key={c.id} className="text-[10px] text-slate-400 flex items-center gap-1.5">
                          <div className="h-2 w-2 rounded bg-violet-500" />
                          <span className="line-clamp-1">{c.name}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2.5 pt-2 border-t border-white/5 justify-between items-center text-[10px] font-semibold">
                      <Link
                        href={`/compare?add=${comp.collegeIds.split(',')[0]}`} // Fallback query builder
                        className="text-teal-400 hover:text-teal-300 transition-colors flex items-center gap-0.5"
                      >
                        Load Matrix <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>

                    <button
                      onClick={() => handleDeleteComparison(comp.id)}
                      className="absolute top-4 right-4 p-1 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 glass-card rounded-2xl border border-white/5">
              <GitCompare className="h-8 w-8 text-slate-500 mx-auto mb-2" />
              <p className="text-xs text-slate-400">No comparisons saved yet.</p>
              <Link
                href="/compare"
                className="text-xs text-teal-400 hover:underline mt-2 inline-block font-semibold"
              >
                Compare Colleges &rarr;
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  Search,
  SlidersHorizontal,
  Star,
  MapPin,
  IndianRupee,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  BookOpen
} from 'lucide-react';

interface Course {
  degree: string;
  name: string;
}

interface College {
  id: string;
  name: string;
  logoUrl: string | null;
  location: string;
  state: string;
  type: string;
  fees: number;
  rating: number;
  established: number;
  courses: Course[];
}

function CollegesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  // Search & Pagination States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'));
  const [sortBy, setSortBy] = useState('rating_desc');

  // Filter States
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [maxFees, setMaxFees] = useState(1500000);
  const [minRating, setMinRating] = useState(0);

  // API Data States
  const [colleges, setColleges] = useState<College[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [availableTypes, setAvailableTypes] = useState<string[]>([]);
  const [availableStates, setAvailableStates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedColleges, setSavedColleges] = useState<string[]>([]);

  // Parse filters from URL on load
  useEffect(() => {
    const typeParam = searchParams.get('type');
    if (typeParam) setSelectedTypes(typeParam.split(','));

    const stateParam = searchParams.get('state');
    if (stateParam) setSelectedStates(stateParam.split(','));

    const feesParam = searchParams.get('maxFees');
    if (feesParam) setMaxFees(parseInt(feesParam));

    const ratingParam = searchParams.get('minRating');
    if (ratingParam) setMinRating(parseFloat(ratingParam));

    setSearch(searchParams.get('search') || '');
    setPage(parseInt(searchParams.get('page') || '1'));
  }, [searchParams]);

  // Fetch bookmarks if logged in
  const fetchBookmarks = async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/saved');
      if (res.ok) {
        const data = await res.json();
        setSavedColleges(data.savedColleges.map((c: any) => c.id));
      }
    } catch (err) {
      console.error('Error fetching bookmarks:', err);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  // Main Fetch Effect
  useEffect(() => {
    const loadColleges = async () => {
      setLoading(true);
      try {
        // Build Query String
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (selectedTypes.length > 0) params.append('type', selectedTypes.join(','));
        if (selectedStates.length > 0) params.append('state', selectedStates.join(','));
        if (maxFees < 1500000) params.append('maxFees', maxFees.toString());
        if (minRating > 0) params.append('minRating', minRating.toString());
        params.append('page', page.toString());
        params.append('limit', '9');

        const res = await fetch(`/api/colleges?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          // Sort results client-side for immediate effect, or let it default
          let list = data.colleges as College[];
          if (sortBy === 'fees_asc') {
            list = [...list].sort((a, b) => a.fees - b.fees);
          } else if (sortBy === 'fees_desc') {
            list = [...list].sort((a, b) => b.fees - a.fees);
          } else if (sortBy === 'name_asc') {
            list = [...list].sort((a, b) => a.name.localeCompare(b.name));
          } else {
            list = [...list].sort((a, b) => b.rating - a.rating);
          }
          setColleges(list);
          setTotal(data.pagination.total);
          setTotalPages(data.pagination.totalPages);
          
          if (availableTypes.length === 0) setAvailableTypes(data.metadata.types);
          if (availableStates.length === 0) setAvailableStates(data.metadata.states);
        }
      } catch (error) {
        console.error('Error fetching colleges:', error);
      } finally {
        setLoading(false);
      }
    };

    loadColleges();
  }, [search, selectedTypes, selectedStates, maxFees, minRating, page, sortBy]);

  // Synchronize state with URL query to enable sharing search configurations
  const updateUrl = (newParams: Record<string, string | null>) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    Object.entries(newParams).forEach(([key, val]) => {
      if (val === null || val === '') {
        current.delete(key);
      } else {
        current.set(key, val);
      }
    });
    // Set page to 1 on filter changes
    if (!newParams.page) current.set('page', '1');
    router.push(`/colleges?${current.toString()}`);
  };

  const handleTypeToggle = (type: string) => {
    const updated = selectedTypes.includes(type)
      ? selectedTypes.filter((t) => t !== type)
      : [...selectedTypes, type];
    setSelectedTypes(updated);
    updateUrl({ type: updated.join(',') || null });
  };

  const handleStateToggle = (state: string) => {
    const updated = selectedStates.includes(state)
      ? selectedStates.filter((s) => s !== state)
      : [...selectedStates, state];
    setSelectedStates(updated);
    updateUrl({ state: updated.join(',') || null });
  };

  const handleResetFilters = () => {
    setSelectedTypes([]);
    setSelectedStates([]);
    setMaxFees(1500000);
    setMinRating(0);
    setSearch('');
    router.push('/colleges');
  };

  const handleSaveToggle = async (collegeId: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to save colleges');
      return;
    }

    try {
      const res = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collegeId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.isSaved) {
          setSavedColleges([...savedColleges, collegeId]);
        } else {
          setSavedColleges(savedColleges.filter((id) => id !== collegeId));
        }
      }
    } catch (err) {
      console.error('Save toggle error:', err);
    }
  };

  const formatCurrency = (val: number) => {
    if (val >= 100000) {
      return `₹${(val / 100000).toFixed(1)} Lakh/yr`;
    }
    return `₹${val.toLocaleString('en-IN')}/yr`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex-grow flex flex-col md:flex-row gap-8">
      {/* Sidebar Filters */}
      <aside className="w-full md:w-64 flex-shrink-0">
        <div className="glass-card rounded-2xl p-6 sticky top-24 space-y-6">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <span className="text-base font-semibold text-white flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-teal-400" />
              Filters
            </span>
            <button
              onClick={handleResetFilters}
              className="text-xs text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          {/* College Types */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Institution Type</label>
            <div className="space-y-1.5 pt-1">
              {availableTypes.length > 0 ? (
                availableTypes.map((type) => (
                  <label key={type} className="flex items-center gap-2.5 text-sm text-slate-300 hover:text-white cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selectedTypes.includes(type)}
                      onChange={() => handleTypeToggle(type)}
                      className="rounded border-white/10 text-violet-600 focus:ring-violet-500/50 bg-slate-950 h-4 w-4"
                    />
                    {type}
                  </label>
                ))
              ) : (
                <div className="h-20 animate-pulse bg-white/5 rounded-lg" />
              )}
            </div>
          </div>

          {/* Fee Range Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span>Max Tuition Fee</span>
            </div>
            <div className="pt-2">
              <input
                type="range"
                min="1000"
                max="1500000"
                step="10000"
                value={maxFees}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setMaxFees(val);
                }}
                onMouseUp={() => updateUrl({ maxFees: maxFees.toString() })}
                onTouchEnd={() => updateUrl({ maxFees: maxFees.toString() })}
                className="w-full accent-teal-400 cursor-pointer bg-slate-800 rounded-lg appearance-none h-1.5"
              />
              <div className="flex justify-between items-center text-xs text-slate-400 mt-2">
                <span>Min: ₹1K</span>
                <span className="font-bold text-teal-400">{formatCurrency(maxFees)}</span>
              </div>
            </div>
          </div>

          {/* Minimum Rating */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Minimum Rating</label>
            <div className="flex gap-2 pt-1">
              {[0, 3.5, 4.0, 4.5].map((ratingVal) => (
                <button
                  key={ratingVal}
                  onClick={() => {
                    setMinRating(ratingVal);
                    updateUrl({ minRating: ratingVal > 0 ? ratingVal.toString() : null });
                  }}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-0.5 ${
                    minRating === ratingVal
                      ? 'bg-teal-400 border-teal-400 text-slate-950 shadow-lg shadow-teal-400/20'
                      : 'border-white/10 hover:border-white/20 text-slate-300'
                  }`}
                >
                  {ratingVal === 0 ? 'All' : (
                    <>
                      {ratingVal}
                      <Star className="h-3 w-3 fill-current" />
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* States */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Location / State</label>
            <div className="max-h-48 overflow-y-auto space-y-1.5 pt-1 pr-2">
              {availableStates.length > 0 ? (
                availableStates.map((state) => (
                  <label key={state} className="flex items-center gap-2.5 text-sm text-slate-300 hover:text-white cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selectedStates.includes(state)}
                      onChange={() => handleStateToggle(state)}
                      className="rounded border-white/10 text-violet-600 focus:ring-violet-500/50 bg-slate-950 h-4 w-4"
                    />
                    {state}
                  </label>
                ))
              ) : (
                <div className="h-28 animate-pulse bg-white/5 rounded-lg" />
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* College Listings List */}
      <section className="flex-1 space-y-6">
        {/* Top Search & Filter Info */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="w-full sm:max-w-md relative flex items-center p-1.5 rounded-xl bg-slate-900/60 border border-white/10 focus-within:border-teal-400/50 transition-all shadow-inner">
            <Search className="absolute left-3.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by college name, city..."
              className="w-full bg-transparent pl-10 pr-3 py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
              {total} Institutions
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:border-teal-400 focus:outline-none cursor-pointer"
            >
              <option value="rating_desc">Highest Rated</option>
              <option value="fees_asc">Tuition: Low to High</option>
              <option value="fees_desc">Tuition: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Loading Indicator */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 animate-pulse bg-white/5 rounded-2xl border border-white/5" />
            ))}
          </div>
        ) : colleges.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {colleges.map((college) => {
                const isBookmarked = savedColleges.includes(college.id);
                return (
                  <Link
                    key={college.id}
                    href={`/colleges/${college.id}`}
                    className="glass-card rounded-2xl overflow-hidden flex flex-col h-full group"
                  >
                    {/* College Banner Overlay */}
                    <div className="h-28 bg-gradient-to-br from-violet-950/40 via-indigo-950/20 to-slate-900 relative">
                      {/* Top Type Badge */}
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold bg-violet-500/20 border border-violet-500/30 text-violet-300">
                        {college.type}
                      </span>
                      {/* Save Button */}
                      <button
                        onClick={(e) => handleSaveToggle(college.id, e)}
                        className={`absolute top-3 right-3 p-1.5 rounded-lg border backdrop-blur transition-all hover:scale-105 cursor-pointer ${
                          isBookmarked
                            ? 'bg-amber-400/20 border-amber-400/50 text-amber-400'
                            : 'bg-black/35 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Content Details */}
                    <div className="p-5 flex-grow flex flex-col justify-between">
                      <div>
                        {/* Title */}
                        <h3 className="text-sm sm:text-base font-bold text-white leading-tight group-hover:text-teal-400 transition-colors line-clamp-2">
                          {college.name}
                        </h3>

                        {/* Location / State */}
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-2">
                          <MapPin className="h-3 w-3" />
                          <span>{college.location}</span>
                        </div>

                        {/* Ratings & Fees Row */}
                        <div className="grid grid-cols-2 gap-4 mt-4 py-2.5 border-y border-white/5 text-xs">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Tuition Fees</span>
                            <span className="font-extrabold text-teal-400 mt-0.5 flex items-center">
                              <IndianRupee className="h-3 w-3" />
                              {formatCurrency(college.fees).replace('₹', '')}
                            </span>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Rating</span>
                            <span className="font-extrabold text-amber-400 mt-0.5 flex items-center gap-1">
                              {college.rating}
                              <Star className="h-3 w-3 fill-current" />
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Course Streams Summary */}
                      <div className="mt-4 pt-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Offered Streams</span>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {Array.from(new Set(college.courses.map((c) => c.degree))).slice(0, 3).map((deg) => (
                            <span key={deg} className="px-2 py-0.5 rounded-full text-[9px] font-medium bg-slate-900 border border-white/5 text-slate-400">
                              {deg}
                            </span>
                          ))}
                          {college.courses.length === 0 && (
                            <span className="text-[10px] text-slate-600">General Degree</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-10">
                <button
                  disabled={page === 1}
                  onClick={() => updateUrl({ page: (page - 1).toString() })}
                  className="p-2 rounded-lg border border-white/10 bg-slate-950 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-900 transition-colors"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-xs text-slate-400 font-semibold">
                  Page {page} of {totalPages}
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => updateUrl({ page: (page + 1).toString() })}
                  className="p-2 rounded-lg border border-white/10 bg-slate-950 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-900 transition-colors"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 glass-card rounded-3xl border border-white/5">
            <BookOpen className="h-10 w-10 text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-200">No Colleges Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2 leading-relaxed">
              We couldn&apos;t find any matching universities based on your active filters. Try loosening your tuition fee ranges or clearing search words.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-6 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/20 hover:bg-violet-500 transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

export default function Colleges() {
  return (
    <Suspense fallback={
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row gap-8 flex-grow">
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="h-80 animate-pulse bg-white/5 rounded-2xl border border-white/5" />
        </aside>
        <section className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 animate-pulse bg-white/5 rounded-2xl border border-white/5" />
            ))}
          </div>
        </section>
      </div>
    }>
      <CollegesContent />
    </Suspense>
  );
}

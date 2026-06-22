'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  GitCompare,
  Trash2,
  Bookmark,
  Star,
  MapPin,
  Building,
  IndianRupee,
  TrendingUp,
  Sliders
} from 'lucide-react';

interface CollegeMin {
  id: string;
  name: string;
  location: string;
  fees: number;
  rating: number;
  type: string;
  established: number;
  campusSize: string | null;
  studentRatio: string | null;
  placements: Array<{
    averagePackage: number;
    highestPackage: number;
    medianPackage: number;
    topRecruiters: string;
  }>;
}

function CompareContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [allColleges, setAllColleges] = useState<CollegeMin[]>([]);
  const [selectedColleges, setSelectedColleges] = useState<CollegeMin[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveName, setSaveName] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');

  // Fetch all colleges summary for dropdowns
  useEffect(() => {
    const fetchAllColleges = async () => {
      try {
        const res = await fetch('/api/colleges?limit=50');
        if (res.ok) {
          const data = await res.json();
          // We fetch details for dropdowns
          const detailsList = await Promise.all(
            (data.colleges as any[]).map(async (c) => {
              const detailRes = await fetch(`/api/colleges/${c.id}`);
              if (detailRes.ok) {
                const detailData = await detailRes.json();
                return detailData.college as CollegeMin;
              }
              return null;
            })
          );
          setAllColleges(detailsList.filter(Boolean) as CollegeMin[]);
        }
      } catch (err) {
        console.error('Error fetching colleges list:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllColleges();
  }, []);

  // Check URL query on load to pre-add a college
  useEffect(() => {
    if (allColleges.length === 0) return;

    const addId = searchParams.get('add');
    if (addId) {
      const match = allColleges.find((c) => c.id === addId);
      if (match && !selectedColleges.some((c) => c.id === addId)) {
        setSelectedColleges((prev) => [...prev, match].slice(0, 3));
      }
    }
  }, [allColleges, searchParams]);

  const handleAddCollege = (id: string) => {
    if (selectedColleges.length >= 3) {
      alert('You can compare a maximum of 3 colleges');
      return;
    }
    const match = allColleges.find((c) => c.id === id);
    if (match && !selectedColleges.some((c) => c.id === id)) {
      setSelectedColleges([...selectedColleges, match]);
    }
  };

  const handleRemoveCollege = (id: string) => {
    setSelectedColleges(selectedColleges.filter((c) => c.id !== id));
  };

  const handleSaveComparison = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to save comparison matrix');
      return;
    }
    if (selectedColleges.length < 2) {
      alert('Select at least 2 colleges to save a comparison');
      return;
    }
    setSaveLoading(true);
    setSaveSuccess('');

    try {
      const res = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_comparison',
          comparisonName: saveName || `${selectedColleges.map((c) => c.name.split(' (')[0]).join(' vs ')}`,
          collegeIds: selectedColleges.map((c) => c.id),
        }),
      });
      if (res.ok) {
        setSaveSuccess('Comparison saved successfully!');
        setSaveName('');
        setTimeout(() => setSaveSuccess(''), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaveLoading(false);
    }
  };

  // Helper values to highlight "best" metrics
  const getCheapestFee = () => {
    if (selectedColleges.length === 0) return 0;
    return Math.min(...selectedColleges.map((c) => c.fees));
  };

  const getHighestRating = () => {
    if (selectedColleges.length === 0) return 0;
    return Math.max(...selectedColleges.map((c) => c.rating));
  };

  const getHighestPlacement = () => {
    if (selectedColleges.length === 0) return 0;
    const averages = selectedColleges.map((c) =>
      c.placements.length > 0 ? c.placements[0].averagePackage : 0
    );
    return Math.max(...averages);
  };

  const handleDownloadCSV = () => {
    if (selectedColleges.length === 0) return;

    const headers = ['Specification', ...selectedColleges.map((c) => c.name)];
    const rows = [
      ['Location', ...selectedColleges.map((c) => c.location)],
      ['Type', ...selectedColleges.map((c) => c.type)],
      ['Rating', ...selectedColleges.map((c) => c.rating.toString())],
      ['Fees (INR)', ...selectedColleges.map((c) => c.fees.toString())],
      ['Established', ...selectedColleges.map((c) => c.established.toString())],
      ['Average Placement', ...selectedColleges.map((c) => c.placements.length > 0 ? `${c.placements[0].averagePackage} LPA` : 'N/A')],
      ['Highest Placement', ...selectedColleges.map((c) => c.placements.length > 0 ? `${c.placements[0].highestPackage} LPA` : 'N/A')],
      ['Campus Size', ...selectedColleges.map((c) => c.campusSize || 'N/A')],
      ['Student-Faculty Ratio', ...selectedColleges.map((c) => c.studentRatio || 'N/A')],
      ['Key Recruiters', ...selectedColleges.map((c) => c.placements.length > 0 ? c.placements[0].topRecruiters : 'N/A')],
    ];

    const csvContent = [
      headers.map(val => `"${val.replace(/"/g, '""')}"`).join(','),
      ...rows.map(row => row.map(val => `"${val.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'college_comparison.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 flex-grow space-y-8">
      {/* Page Title */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-400 border border-teal-500/25">
          <GitCompare className="h-3.5 w-3.5" />
          Side-by-Side Spec Matrix
        </span>
        <h1 className="font-heading text-3xl font-extrabold text-white">Compare Colleges</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Select up to 3 colleges to compare tuition fees, rating, and placements dynamically.
        </p>
      </div>

      {/* Selectors */}
      <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 justify-between border border-white/5">
        <div className="w-full md:max-w-md space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Choose College to Add</label>
          <div className="flex gap-3">
            <select
              onChange={(e) => {
                if (e.target.value) {
                  handleAddCollege(e.target.value);
                  e.target.value = '';
                }
              }}
              disabled={selectedColleges.length >= 3}
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-2.5 text-xs sm:text-sm text-slate-300 focus:border-teal-400 focus:outline-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <option value="">-- Click to search & add college --</option>
              {allColleges
                .filter((c) => !selectedColleges.some((sc) => sc.id === c.id))
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.location})
                  </option>
                ))}
            </select>
            {selectedColleges.length > 0 && (
              <button
                type="button"
                onClick={handleDownloadCSV}
                className="py-2.5 px-4 rounded-xl bg-slate-900 border border-white/10 hover:border-teal-400/50 text-slate-200 hover:text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                Download CSV
              </button>
            )}
          </div>
        </div>

        {/* Save Comparison trigger */}
        {selectedColleges.length >= 2 && user && (
          <form onSubmit={handleSaveComparison} className="flex items-end gap-3 w-full md:w-auto">
            <div className="space-y-1 flex-grow md:flex-grow-0 md:w-48">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Comparison Matrix Name</label>
              <input
                type="text"
                required
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="e.g. Top Engineering B.Tech"
                className="w-full px-3 py-2 rounded-xl glass-input text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={saveLoading}
              className="py-2.5 px-4 rounded-xl bg-teal-400 text-slate-950 hover:bg-teal-300 font-bold text-xs shadow-lg shadow-teal-400/10 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <Bookmark className="h-3.5 w-3.5" />
              Save Layout
            </button>
          </form>
        )}
      </div>

      {saveSuccess && (
        <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs py-2 px-4 rounded-xl text-center max-w-sm mx-auto">
          {saveSuccess}
        </div>
      )}

      {/* Comparison Specifications Table Grid */}
      {selectedColleges.length > 0 ? (
        <div className="glass-card rounded-2xl overflow-hidden border border-white/5 shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/5 bg-slate-950/40">
                  <th className="p-4 sm:p-5 text-slate-500 font-bold w-1/4">Specification Matrix</th>
                  {selectedColleges.map((college) => (
                    <th key={college.id} className="p-4 sm:p-5 font-bold text-white relative">
                      <div className="flex flex-col gap-2 pr-6">
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-violet-500/20 border border-violet-500/30 text-violet-300 w-fit">
                          {college.type}
                        </span>
                        <span className="line-clamp-2 leading-tight">{college.name}</span>
                      </div>
                      <button
                        onClick={() => handleRemoveCollege(college.id)}
                        className="absolute top-4 right-4 p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </th>
                  ))}
                  {/* Empty Column Placeholders if less than 3 */}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <th key={i} className="p-4 sm:p-5 text-slate-600 italic font-medium text-xs text-center border-l border-white/5">
                      Empty Slot. Add a college to compare.
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {/* Location */}
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-400 flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-slate-500" /> Location
                  </td>
                  {selectedColleges.map((c) => (
                    <td key={c.id} className="p-4 sm:p-5">{c.location}</td>
                  ))}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <td key={i} className="p-4 sm:p-5 border-l border-white/5" />
                  ))}
                </tr>

                {/* Rating */}
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-400 flex items-center gap-1">
                    <Star className="h-4 w-4 text-slate-500" /> Average Rating
                  </td>
                  {selectedColleges.map((c) => {
                    const isBest = c.rating === getHighestRating() && selectedColleges.length > 1;
                    return (
                      <td key={c.id} className={`p-4 sm:p-5 font-bold ${isBest ? 'text-amber-400' : ''}`}>
                        <span className="flex items-center gap-1">
                          {c.rating}
                          <Star className="h-3.5 w-3.5 fill-current" />
                          {isBest && <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-400/10 border border-amber-400/30">Highest</span>}
                        </span>
                      </td>
                    );
                  })}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <td key={i} className="p-4 sm:p-5 border-l border-white/5" />
                  ))}
                </tr>

                {/* Fees */}
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-400 flex items-center gap-1">
                    <IndianRupee className="h-4 w-4 text-slate-500" /> Annual Fees
                  </td>
                  {selectedColleges.map((c) => {
                    const isCheapest = c.fees === getCheapestFee() && selectedColleges.length > 1;
                    return (
                      <td key={c.id} className={`p-4 sm:p-5 font-bold ${isCheapest ? 'text-emerald-400' : ''}`}>
                        <span>₹{c.fees.toLocaleString('en-IN')}</span>
                        {isCheapest && <span className="ml-2 text-[9px] px-1.5 py-0.5 rounded bg-emerald-400/10 border border-emerald-400/30 font-bold">Cheapest</span>}
                      </td>
                    );
                  })}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <td key={i} className="p-4 sm:p-5 border-l border-white/5" />
                  ))}
                </tr>

                {/* Established */}
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-400 flex items-center gap-1">
                    <Building className="h-4 w-4 text-slate-500" /> Established
                  </td>
                  {selectedColleges.map((c) => (
                    <td key={c.id} className="p-4 sm:p-5">{c.established}</td>
                  ))}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <td key={i} className="p-4 sm:p-5 border-l border-white/5" />
                  ))}
                </tr>

                {/* Average Placements Package */}
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-400 flex items-center gap-1">
                    <TrendingUp className="h-4 w-4 text-slate-500" /> Avg Placement
                  </td>
                  {selectedColleges.map((c) => {
                    const avg = c.placements.length > 0 ? c.placements[0].averagePackage : 0;
                    const isBest = avg === getHighestPlacement() && selectedColleges.length > 1 && avg > 0;
                    return (
                      <td key={c.id} className={`p-4 sm:p-5 font-bold ${isBest ? 'text-teal-400' : ''}`}>
                        {avg > 0 ? `${avg.toFixed(1)} LPA` : 'N/A'}
                        {isBest && <span className="ml-2 text-[9px] px-1.5 py-0.5 rounded bg-teal-400/10 border border-teal-400/30 font-bold">Best Package</span>}
                      </td>
                    );
                  })}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <td key={i} className="p-4 sm:p-5 border-l border-white/5" />
                  ))}
                </tr>

                {/* Highest Package */}
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-400 flex items-center gap-1">
                    <TrendingUp className="h-4 w-4 text-slate-500" /> Highest Package
                  </td>
                  {selectedColleges.map((c) => {
                    const h = c.placements.length > 0 ? c.placements[0].highestPackage : 0;
                    return (
                      <td key={c.id} className="p-4 sm:p-5 font-semibold">
                        {h > 0 ? `${h.toFixed(1)} LPA` : 'N/A'}
                      </td>
                    );
                  })}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <td key={i} className="p-4 sm:p-5 border-l border-white/5" />
                  ))}
                </tr>

                {/* Campus Size */}
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-400 flex items-center gap-1">
                    <Sliders className="h-4 w-4 text-slate-500" /> Campus Size
                  </td>
                  {selectedColleges.map((c) => (
                    <td key={c.id} className="p-4 sm:p-5">{c.campusSize || 'N/A'}</td>
                  ))}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <td key={i} className="p-4 sm:p-5 border-l border-white/5" />
                  ))}
                </tr>

                {/* Faculty-Student Ratio */}
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-400 flex items-center gap-1">
                    <Building className="h-4 w-4 text-slate-500" /> Student-Faculty Ratio
                  </td>
                  {selectedColleges.map((c) => (
                    <td key={c.id} className="p-4 sm:p-5">{c.studentRatio || 'N/A'}</td>
                  ))}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <td key={i} className="p-4 sm:p-5 border-l border-white/5" />
                  ))}
                </tr>

                {/* Recruiters */}
                <tr className="hover:bg-white/5 transition-colors">
                  <td className="p-4 sm:p-5 font-semibold text-slate-400 flex items-center gap-1">
                    <Star className="h-4 w-4 text-slate-500" /> Key Recruiter Brands
                  </td>
                  {selectedColleges.map((c) => {
                    const recruiters = c.placements.length > 0 ? c.placements[0].topRecruiters : '';
                    return (
                      <td key={c.id} className="p-4 sm:p-5 text-xs text-slate-400 leading-normal font-sans">
                        {recruiters || 'N/A'}
                      </td>
                    );
                  })}
                  {Array.from({ length: 3 - selectedColleges.length }).map((_, i) => (
                    <td key={i} className="p-4 sm:p-5 border-l border-white/5" />
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 glass-card rounded-3xl border border-white/5">
          <GitCompare className="h-10 w-10 text-slate-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-200">No Colleges Selected</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2 leading-relaxed">
            Please search and select at least one university above to build a comparative matrix.
          </p>
        </div>
      )}
    </div>
  );
}

export default function Compare() {
  return (
    <Suspense fallback={
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 flex-grow text-center">
        <div className="h-80 animate-pulse bg-white/5 rounded-2xl border border-white/5" />
      </div>
    }>
      <CompareContent />
    </Suspense>
  );
}

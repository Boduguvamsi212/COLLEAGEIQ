'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  HelpCircle,
  Star,
  MapPin,
  IndianRupee,
  ChevronRight,
  TrendingUp,
  Activity,
  ThumbsUp
} from 'lucide-react';

interface RecommendedCourse {
  id: string;
  name: string;
  closingRank: number;
  openingRank: number;
  probability: 'High' | 'Medium' | 'Low';
  colorClass: string;
  year: number;
}

interface Recommendation {
  college: {
    id: string;
    name: string;
    logoUrl: string | null;
    location: string;
    fees: number;
    rating: number;
    type: string;
  };
  courses: RecommendedCourse[];
}

export default function PredictorPage() {
  // Form inputs
  const [exam, setExam] = useState('JEE Advanced');
  const [rank, setRank] = useState('');
  const [category, setCategory] = useState('General');
  
  // Results
  const [results, setResults] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [totalMatches, setTotalMatches] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rank || parseInt(rank) <= 0) {
      alert('Please enter a valid positive rank');
      return;
    }

    setLoading(true);
    setHasSearched(true);

    try {
      const res = await fetch(`/api/predictor?exam=${encodeURIComponent(exam)}&rank=${rank}&category=${category}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.recommendations);
        setTotalMatches(data.totalMatches);
      }
    } catch (err) {
      console.error('Predictor query error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getExamPlaceholder = () => {
    if (exam === 'CAT') return 'Enter CAT percentile (e.g. 99)';
    if (exam === 'BITSAT') return 'Enter BITSAT score (e.g. 320)';
    return 'Enter your rank (e.g. 500)';
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 flex-grow space-y-8">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-400 border border-violet-500/25">
          <Award className="h-3.5 w-3.5 animate-pulse" />
          Predictive Cutoff Engine
        </span>
        <h1 className="font-heading text-3xl font-extrabold text-white">Admission Predictor</h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Match your competitive exam ranks against historical cutoff metrics to find your admission probabilities.
        </p>
      </div>

      {/* Input Form Dashboard */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 max-w-2xl mx-auto border border-white/5 bg-slate-950/20 backdrop-blur-md">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-sm">
          {/* Exam Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Target Exam</label>
            <select
              value={exam}
              onChange={(e) => {
                setExam(e.target.value);
                setResults([]);
                setHasSearched(false);
              }}
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-slate-300 focus:border-teal-400 focus:outline-none cursor-pointer"
            >
              <option value="JEE Advanced">JEE Advanced</option>
              <option value="JEE Main">JEE Main</option>
              <option value="NEET">NEET (Medical)</option>
              <option value="CAT">CAT (Management)</option>
              <option value="BITSAT">BITSAT</option>
            </select>
          </div>

          {/* Rank/Score Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {exam === 'CAT' ? 'CAT Percentile' : exam === 'BITSAT' ? 'BITSAT Score' : 'Your Rank'}
            </label>
            <input
              type="number"
              required
              min="1"
              value={rank}
              onChange={(e) => setRank(e.target.value)}
              placeholder={getExamPlaceholder()}
              className="w-full px-3 py-2 rounded-xl glass-input text-xs sm:text-sm"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2.5 text-slate-300 focus:border-teal-400 focus:outline-none cursor-pointer"
            >
              <option value="General">General (UR)</option>
              <option value="OBC">OBC-NCL</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
              <option value="EWS">Gen-EWS</option>
            </select>
          </div>

          {/* Submit */}
          <div className="sm:col-span-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <Activity className="h-4 w-4" />
                  Predict Recommended Colleges
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {hasSearched && (
        <div className="space-y-6">
          <div className="flex justify-between items-center max-w-2xl mx-auto border-b border-white/5 pb-3">
            <h2 className="text-base sm:text-lg font-bold text-white">Recommended Options</h2>
            <span className="text-xs px-2.5 py-1 rounded bg-teal-500/10 border border-teal-500/30 text-teal-300 font-bold">
              {totalMatches} Matches Found
            </span>
          </div>

          {loading ? (
            <div className="space-y-4 max-w-2xl mx-auto">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-44 animate-pulse bg-white/5 rounded-2xl border border-white/5" />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-6 max-w-2xl mx-auto">
              {results.map((res) => (
                <div key={res.college.id} className="glass-card rounded-2xl p-6 border border-white/5 shadow-xl space-y-4">
                  {/* College Header */}
                  <div className="flex items-center justify-between gap-4 flex-wrap border-b border-white/5 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-slate-900 border border-white/5 flex items-center justify-center font-bold text-white uppercase text-sm">
                        {res.college.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                          {res.college.name}
                        </h3>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                          <MapPin className="h-3 w-3" />
                          <span>{res.college.location}</span>
                        </div>
                      </div>
                    </div>
                    <Link
                      href={`/colleges/${res.college.id}`}
                      className="text-xs text-teal-400 hover:text-teal-300 font-semibold flex items-center"
                    >
                      Details <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>

                  {/* Predicted Courses list */}
                  <div className="space-y-3.5">
                    {res.courses.map((course) => (
                      <div key={course.id} className="flex justify-between items-center py-2 text-xs border-b border-white/5 last:border-0 last:pb-0">
                        <div className="space-y-0.5">
                          <span className="font-semibold text-slate-200">{course.name}</span>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500">
                            <span>Cutoff: {course.openingRank} - {course.closingRank} ({course.year})</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 ${course.colorClass}`}>
                            {course.probability} Chance
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 glass-card rounded-3xl max-w-2xl mx-auto border border-white/5">
              <HelpCircle className="h-10 w-10 text-slate-500 mx-auto mb-4" />
              <h3 className="text-base font-bold text-slate-200">No Admission Matches Found</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto mt-2 leading-relaxed">
                Your rank may exceed the historic closing cutoffs listed in our database for {exam} under the {category} category. Try selecting other exams or check cutoff brackets.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

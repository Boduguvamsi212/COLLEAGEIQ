'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  MapPin,
  Calendar,
  Building,
  Globe,
  Star,
  Users,
  Percent,
  Bookmark,
  Send,
  Plus,
  Search,
  MessageSquare,
  ThumbsUp,
  Award,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

interface Course {
  id: string;
  name: string;
  degree: string;
  duration: string;
  fees: number;
  seats: number | null;
}

interface Placement {
  id: string;
  year: number;
  highestPackage: number;
  averagePackage: number;
  medianPackage: number;
  placementPercentage: number;
  recruitersCount: number | null;
  topRecruiters: string;
}

interface Review {
  id: string;
  title: string;
  content: string;
  rating: number;
  pros: string | null;
  cons: string | null;
  academicRating: number;
  placementRating: number;
  campusRating: number;
  createdAt: string;
  user: {
    name: string;
  };
}

interface QAAnswer {
  id: string;
  content: string;
  upvotes: number;
  createdAt: string;
  user: {
    name: string;
  };
}

interface QAPost {
  id: string;
  title: string;
  content: string;
  upvotes: number;
  createdAt: string;
  user: {
    name: string;
  };
  answers: QAAnswer[];
}

interface Cutoff {
  id: string;
  exam: string;
  courseName: string;
  category: string;
  openingRank: number;
  closingRank: number;
  year: number;
}

interface CollegeDetails {
  id: string;
  name: string;
  logoUrl: string | null;
  coverUrl: string | null;
  location: string;
  state: string;
  type: string;
  established: number;
  rating: number;
  fees: number;
  overview: string;
  campusSize: string | null;
  studentRatio: string | null;
  genderRatio: string | null;
  website: string | null;
  courses: Course[];
  placements: Placement[];
  reviews: Review[];
  cutoffs: Cutoff[];
  qaPosts: QAPost[];
}

export default function CollegeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  const { user } = useAuth();

  const [collegeData, setCollegeData] = useState<CollegeDetails | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'placements' | 'reviews' | 'qa'>('overview');
  const [loading, setLoading] = useState(true);

  // Courses Search
  const [courseSearch, setCourseSearch] = useState('');

  // Review Form States
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewPros, setReviewPros] = useState('');
  const [reviewCons, setReviewCons] = useState('');
  const [reviewAcademics, setReviewAcademics] = useState(5);
  const [reviewPlacement, setReviewPlacement] = useState(5);
  const [reviewCampus, setReviewCampus] = useState(5);
  const [reviewSubmitLoading, setReviewSubmitLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');

  // Q&A States
  const [newQuestionTitle, setNewQuestionTitle] = useState('');
  const [newQuestionContent, setNewQuestionContent] = useState('');
  const [qaSubmitLoading, setQaSubmitLoading] = useState(false);
  const [activeQuestionIdForReply, setActiveQuestionIdForReply] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  const loadCollegeDetails = async () => {
    try {
      const res = await fetch(`/api/colleges/${id}`);
      if (res.ok) {
        const data = await res.json();
        setCollegeData(data.college);
        setIsSaved(data.isSaved);
      } else {
        router.push('/colleges');
      }
    } catch (error) {
      console.error('Error fetching college details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadCollegeDetails();
    }
  }, [id]);

  const handleSaveToggle = async () => {
    if (!user) {
      alert('Please log in to save colleges');
      return;
    }

    try {
      const res = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collegeId: id }),
      });
      if (res.ok) {
        const data = await res.json();
        setIsSaved(data.isSaved);
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    setReviewSubmitLoading(true);

    if (!user) {
      setReviewError('You must be logged in to submit a review');
      setReviewSubmitLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/colleges/${id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: reviewRating,
          title: reviewTitle,
          content: reviewContent,
          pros: reviewPros,
          cons: reviewCons,
          academicRating: reviewAcademics,
          placementRating: reviewPlacement,
          campusRating: reviewCampus,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        // Clear forms and reload
        setReviewTitle('');
        setReviewContent('');
        setReviewPros('');
        setReviewCons('');
        setReviewRating(5);
        setReviewAcademics(5);
        setReviewPlacement(5);
        setReviewCampus(5);
        loadCollegeDetails();
      } else {
        setReviewError(data.error || 'Failed to submit review');
      }
    } catch (err) {
      setReviewError('Network error occurred');
    } finally {
      setReviewSubmitLoading(false);
    }
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setQaSubmitLoading(true);

    try {
      const res = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newQuestionTitle,
          content: newQuestionContent,
          collegeId: id,
        }),
      });
      if (res.ok) {
        setNewQuestionTitle('');
        setNewQuestionContent('');
        loadCollegeDetails();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setQaSubmitLoading(false);
    }
  };

  const handleAnswerSubmit = async (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !replyContent.trim()) return;

    try {
      const res = await fetch(`/api/qa/${postId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyContent }),
      });
      if (res.ok) {
        setReplyContent('');
        setActiveQuestionIdForReply(null);
        loadCollegeDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpvote = async (targetId: string, type: 'question' | 'answer') => {
    if (!user) {
      alert('Please log in to upvote');
      return;
    }

    try {
      const res = await fetch(`/api/qa/${targetId}?type=${type}`, {
        method: 'PUT',
      });
      if (res.ok) {
        loadCollegeDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getReviewStats = () => {
    const list = collegeData?.reviews || [];
    const totalReviews = list.length;
    
    const avgAcademics = totalReviews > 0 ? list.reduce((sum, r) => sum + r.academicRating, 0) / totalReviews : 0;
    const avgPlacements = totalReviews > 0 ? list.reduce((sum, r) => sum + r.placementRating, 0) / totalReviews : 0;
    const avgCampus = totalReviews > 0 ? list.reduce((sum, r) => sum + r.campusRating, 0) / totalReviews : 0;

    const starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    list.forEach((r) => {
      const rounded = Math.min(5, Math.max(1, Math.round(r.rating))) as 5 | 4 | 3 | 2 | 1;
      if (starCounts[rounded] !== undefined) starCounts[rounded]++;
    });

    return {
      totalReviews,
      avgAcademics,
      avgPlacements,
      avgCampus,
      starCounts,
    };
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 space-y-6 flex-grow">
        <div className="h-64 animate-pulse bg-white/5 rounded-3xl border border-white/5" />
        <div className="h-10 animate-pulse bg-white/5 rounded-xl border border-white/5 w-1/3" />
        <div className="h-80 animate-pulse bg-white/5 rounded-3xl border border-white/5" />
      </div>
    );
  }

  if (!collegeData) {
    return (
      <div className="text-center py-20 flex-grow">
        <h3 className="text-xl font-bold text-white">College profile not found.</h3>
      </div>
    );
  }

  const filteredCourses = collegeData.courses.filter((course) =>
    course.name.toLowerCase().includes(courseSearch.toLowerCase()) ||
    course.degree.toLowerCase().includes(courseSearch.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 flex-grow space-y-8">
      {/* College Banner & Header */}
      <div className="rounded-3xl overflow-hidden border border-white/10 relative shadow-2xl bg-gradient-to-b from-slate-900 to-slate-950">
        <div className="h-44 sm:h-64 w-full bg-cover bg-center opacity-65 relative" style={{ backgroundImage: `url(${collegeData.coverUrl || 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200&auto=format&fit=crop&q=80'})` }}>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
        </div>

        <div className="px-6 pb-6 relative -mt-10 sm:-mt-16 flex flex-col sm:flex-row sm:items-end justify-between gap-6 z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <div className="h-20 w-20 sm:h-28 sm:w-28 rounded-2xl bg-slate-950 border border-white/10 p-2 shadow-xl flex-shrink-0 flex items-center justify-center">
              <Building className="h-12 w-12 sm:h-16 sm:w-16 text-teal-400" />
            </div>
            <div className="space-y-1.5">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-violet-500/20 border border-violet-500/30 text-violet-300">
                {collegeData.type}
              </span>
              <h1 className="text-xl sm:text-3xl font-extrabold text-white leading-tight">
                {collegeData.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 pt-0.5">
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-teal-400" />
                  {collegeData.location}, {collegeData.state}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-violet-400" />
                  Est. {collegeData.established}
                </span>
                {collegeData.website && (
                  <a
                    href={collegeData.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-teal-400 hover:underline hover:text-teal-300"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Official Website &rarr;
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Call to Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveToggle}
              className={`flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-lg transition-all cursor-pointer hover:scale-[1.03] ${
                isSaved
                  ? 'bg-amber-400/20 border-amber-400/50 text-amber-400 shadow-amber-400/5'
                  : 'bg-slate-900 border-white/10 text-slate-300'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save to Profile'}
            </button>

            <Link
              href={`/compare?add=${collegeData.id}`}
              className="flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-500/20 hover:bg-violet-500 transition-all cursor-pointer hover:scale-[1.03]"
            >
              Compare Specs
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="border-b border-white/5 flex gap-2 overflow-x-auto pb-px">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'courses', label: 'Courses & Fees' },
          { id: 'placements', label: 'Placements' },
          { id: 'reviews', label: 'Student Reviews' },
          { id: 'qa', label: 'Discussions (Q&A)' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-3 px-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-teal-400 text-teal-400 font-bold'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="space-y-6">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Overview Detail text */}
            <div className="md:col-span-2 space-y-6">
              <div className="glass-card rounded-2xl p-6 space-y-3">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  About Institution
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                  {collegeData.overview}
                </p>
              </div>

              {/* Ranks & Cutoffs info if exist */}
              {collegeData.cutoffs.length > 0 && (
                <div className="glass-card rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Award className="h-4 w-4 text-teal-400" />
                    Historical Entry Cutoffs
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/5 text-slate-500 font-semibold">
                          <th className="py-2.5">Course Name</th>
                          <th className="py-2.5">Exam</th>
                          <th className="py-2.5">Category</th>
                          <th className="py-2.5 text-right">Opening Rank</th>
                          <th className="py-2.5 text-right">Closing Rank</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-slate-300">
                        {collegeData.cutoffs.map((c) => (
                          <tr key={c.id} className="hover:bg-white/5 transition-colors">
                            <td className="py-2.5 font-medium">{c.courseName}</td>
                            <td className="py-2.5 text-slate-400">{c.exam}</td>
                            <td className="py-2.5">{c.category}</td>
                            <td className="py-2.5 text-right">{c.openingRank}</td>
                            <td className="py-2.5 text-right font-semibold text-teal-400">{c.closingRank}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Metrics Sidebar */}
            <div className="space-y-6">
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Institution Stats</h3>
                <div className="space-y-3.5 text-xs text-slate-300">
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-slate-500">Rating</span>
                    <span className="font-bold text-amber-400 flex items-center gap-1">
                      {collegeData.rating}
                      <Star className="h-3 w-3 fill-current" />
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-slate-500">Campus Size</span>
                    <span className="font-semibold">{collegeData.campusSize || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-slate-500">Faculty Ratio</span>
                    <span className="font-semibold">{collegeData.studentRatio || '1:15'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-500">Gender Ratio</span>
                    <span className="font-semibold">{collegeData.genderRatio || '60:40'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* COURSES TAB */}
        {activeTab === 'courses' && (
          <div className="glass-card rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-white">Offered Courses Catalog</h2>
              <div className="w-full sm:max-w-xs relative flex items-center p-1 rounded-xl bg-slate-950 border border-white/10 focus-within:border-teal-400/50">
                <Search className="absolute left-3 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  placeholder="Filter courses..."
                  className="w-full bg-transparent pl-9 pr-3 py-1 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-semibold">
                    <th className="py-3">Course Name</th>
                    <th className="py-3">Degree</th>
                    <th className="py-3">Duration</th>
                    <th className="py-3 text-right">Annual Fees</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {filteredCourses.length > 0 ? (
                    filteredCourses.map((c) => (
                      <tr key={c.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 font-semibold text-slate-100">{c.name}</td>
                        <td className="py-3 text-slate-400">{c.degree}</td>
                        <td className="py-3 text-slate-400">{c.duration}</td>
                        <td className="py-3 text-right font-bold text-teal-400">
                          ₹{c.fees.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-10 text-center text-xs text-slate-500">
                        No courses found matching "{courseSearch}"
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PLACEMENTS TAB */}
        {activeTab === 'placements' && (
          <div className="space-y-6">
            {collegeData.placements.map((p) => (
              <div key={p.id} className="glass-card rounded-2xl p-6 space-y-6">
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <TrendingUp className="h-4.5 w-4.5 text-teal-400" />
                    Placements Statistics ({p.year})
                  </h3>
                  <span className="text-xs px-2.5 py-1 rounded bg-teal-500/10 border border-teal-500/30 text-teal-300 font-bold">
                    {p.placementPercentage}% Placed
                  </span>
                </div>

                {/* Salary Package Graphs (Visual Chart mockup using clean responsive divs) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { label: 'Highest Package', value: p.highestPackage, color: 'from-pink-500 to-rose-500', glow: 'shadow-rose-500/10' },
                    { label: 'Average Package', value: p.averagePackage, color: 'from-violet-500 to-indigo-500', glow: 'shadow-indigo-500/10' },
                    { label: 'Median Package', value: p.medianPackage, color: 'from-teal-500 to-emerald-500', glow: 'shadow-teal-500/10' },
                  ].map((pkg, idx) => (
                    <div key={idx} className={`rounded-xl p-5 bg-slate-950 border border-white/5 shadow-xl flex flex-col justify-between ${pkg.glow}`}>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{pkg.label}</span>
                      <div className="mt-4 flex items-end justify-between">
                        <span className="text-2xl sm:text-3xl font-extrabold text-slate-100">
                          {pkg.value.toFixed(1)} <span className="text-xs font-semibold text-slate-500">LPA</span>
                        </span>
                        {/* Custom visual progress block bar */}
                        <div className="w-12 h-6 bg-slate-900 rounded overflow-hidden flex items-end">
                          <div className={`w-full bg-gradient-to-t ${pkg.color}`} style={{ height: `${Math.min(100, (pkg.value / p.highestPackage) * 100)}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recruiters list */}
                <div className="pt-2 space-y-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Top Recruiting Partners</span>
                  <div className="flex flex-wrap gap-2">
                    {p.topRecruiters.split(',').map((rec) => (
                      <span key={rec} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-white/5 text-xs text-slate-300 font-medium">
                        {rec.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            {collegeData.placements.length === 0 && (
              <div className="text-center py-10 glass-card rounded-2xl">
                <p className="text-xs text-slate-400">No placements data cataloged yet.</p>
              </div>
            )}
          </div>
        )}

        {/* REVIEWS TAB */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {/* Reviews Analytics Card */}
            {(() => {
              const stats = getReviewStats();
              return (
                <div className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 border border-white/5 bg-slate-950/40">
                  {/* Left Column: Aggregated Score */}
                  <div className="flex flex-col items-center justify-center text-center p-4 md:border-r border-white/5">
                    <span className="text-4xl sm:text-5xl font-extrabold text-amber-400 flex items-center gap-1 justify-center">
                      {collegeData.rating.toFixed(1)}
                      <Star className="h-7 w-7 fill-current" />
                    </span>
                    <span className="text-xs text-slate-400 mt-2 font-medium">Based on {stats.totalReviews} Student Reviews</span>
                  </div>

                  {/* Middle Column: Star Breakdown Bars */}
                  <div className="space-y-2.5 flex flex-col justify-center">
                    {[5, 4, 3, 2, 1].map((stars) => {
                      const count = stats.starCounts[stars as 5|4|3|2|1] || 0;
                      const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
                      return (
                        <div key={stars} className="flex items-center gap-3 text-xs">
                          <span className="w-10 text-slate-400 font-medium flex items-center gap-0.5 justify-end">
                            {stars} <Star className="h-3 w-3 fill-current text-amber-400" />
                          </span>
                          <div className="flex-grow h-2 bg-slate-900 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-400 rounded-full" style={{ width: `${percentage}%` }} />
                          </div>
                          <span className="w-8 text-slate-400 font-semibold">{count}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Column: Parameters Breakdown */}
                  <div className="space-y-3.5 flex flex-col justify-center">
                    {[
                      { label: 'Academic & Faculty', val: stats.avgAcademics, color: 'bg-violet-500' },
                      { label: 'Placements & Jobs', val: stats.avgPlacements, color: 'bg-teal-400' },
                      { label: 'Campus Life & Hostels', val: stats.avgCampus, color: 'bg-indigo-500' },
                    ].map((param, idx) => (
                      <div key={idx} className="space-y-1 text-xs">
                        <div className="flex justify-between items-center text-slate-300 font-medium">
                          <span>{param.label}</span>
                          <span className="font-bold">{param.val.toFixed(1)} / 5.0</span>
                        </div>
                        <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                          <div className={`h-full ${param.color} rounded-full`} style={{ width: `${(param.val / 5) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Reviews list */}
              <div className="md:col-span-2 space-y-6">
              <div className="space-y-4">
                <h3 className="text-base font-bold text-white">Student Testimonials</h3>
                {collegeData.reviews.length > 0 ? (
                  collegeData.reviews.map((r) => (
                    <div key={r.id} className="glass-card rounded-2xl p-5 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-full bg-slate-800 text-slate-300 font-bold flex items-center justify-center uppercase text-xs">
                            {r.user.name.charAt(0)}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">{r.user.name}</h4>
                            <span className="text-[10px] text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <span className="flex items-center gap-1 rounded bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 text-xs text-amber-400 font-bold">
                          {r.rating.toFixed(1)}
                          <Star className="h-3 w-3 fill-current" />
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-slate-200">{r.title}</h4>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans">
                          {r.content}
                        </p>
                      </div>

                      {/* Pros & Cons */}
                      {(r.pros || r.cons) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-[11px] border-t border-white/5">
                          {r.pros && (
                            <div className="text-emerald-400">
                              <span className="font-bold text-slate-400 text-[10px] uppercase">Pros</span>
                              <p className="mt-0.5 leading-relaxed">{r.pros}</p>
                            </div>
                          )}
                          {r.cons && (
                            <div className="text-rose-400">
                              <span className="font-bold text-slate-400 text-[10px] uppercase">Cons</span>
                              <p className="mt-0.5 leading-relaxed">{r.cons}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 glass-card rounded-2xl">
                    <p className="text-xs text-slate-400">Be the first to review this college!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Write Review Form */}
            <div>
              <div className="glass-card rounded-2xl p-6 sticky top-24 space-y-4">
                <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">Submit Review</h3>
                
                {user ? (
                  <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
                    {reviewError && (
                      <div className="bg-rose-500/15 border border-rose-500/30 rounded-lg p-2.5 text-rose-300">
                        {reviewError}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-slate-400 font-medium">Overall Rating</label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setReviewRating(s)}
                            className="text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Star className={`h-6 w-6 ${reviewRating >= s ? 'fill-current' : ''}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-400 font-medium">Review Title</label>
                      <input
                        type="text"
                        required
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        placeholder="Summarize your experience..."
                        className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-400 font-medium">Detailed Review</label>
                      <textarea
                        required
                        rows={4}
                        value={reviewContent}
                        onChange={(e) => setReviewContent(e.target.value)}
                        placeholder="Share your detailed feedback on campus facilities, faculty quality, and exams..."
                        className="w-full px-3 py-2 rounded-lg glass-input text-xs resize-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-400 font-medium">Pros (Optional)</label>
                      <input
                        type="text"
                        value={reviewPros}
                        onChange={(e) => setReviewPros(e.target.value)}
                        placeholder="What did you love? (e.g. Hostels, fests)"
                        className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-slate-400 font-medium">Cons (Optional)</label>
                      <input
                        type="text"
                        value={reviewCons}
                        onChange={(e) => setReviewCons(e.target.value)}
                        placeholder="What could be improved? (e.g. Strict attendance)"
                        className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={reviewSubmitLoading}
                      className="w-full py-2 bg-teal-400 rounded-lg font-bold text-slate-950 shadow-lg shadow-teal-400/10 hover:bg-teal-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {reviewSubmitLoading ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                      ) : (
                        'Submit Review'
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-6 text-slate-400 leading-relaxed text-xs">
                    Please log in to submit a student review for this institution.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        )}

        {/* DISCUSSIONS TAB */}
        {activeTab === 'qa' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* QA Threads list */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="text-base font-bold text-white">Community Q&A Forum</h3>
              
              {collegeData.qaPosts.length > 0 ? (
                collegeData.qaPosts.map((post) => (
                  <div key={post.id} className="glass-card rounded-2xl p-5 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-500 font-bold">
                          Asked by {post.user.name} • {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-white leading-tight">
                          {post.title}
                        </h4>
                        <p className="text-xs text-slate-300 font-sans mt-1">
                          {post.content}
                        </p>
                      </div>

                      <button
                        onClick={() => handleUpvote(post.id, 'question')}
                        className="flex items-center gap-1 rounded-lg border border-white/5 bg-slate-900 px-2 py-1 text-slate-400 hover:text-white transition-colors text-xs"
                      >
                        <ThumbsUp className="h-3 w-3" />
                        {post.upvotes}
                      </button>
                    </div>

                    {/* Answers list */}
                    {post.answers.length > 0 && (
                      <div className="space-y-3 pt-3 border-t border-white/5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Replies ({post.answers.length})</span>
                        <div className="space-y-2.5">
                          {post.answers.map((ans) => (
                            <div key={ans.id} className="bg-slate-950/60 rounded-xl p-3 border border-white/5 space-y-1 text-xs">
                              <div className="flex justify-between items-center text-[10px] text-slate-500">
                                <span>{ans.user.name}</span>
                                <button
                                  onClick={() => handleUpvote(ans.id, 'answer')}
                                  className="flex items-center gap-0.5 hover:text-white"
                                >
                                  <ThumbsUp className="h-2.5 w-2.5" />
                                  {ans.upvotes}
                                </button>
                              </div>
                              <p className="text-slate-300 font-sans">{ans.content}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Reply form activation */}
                    <div className="pt-2">
                      {activeQuestionIdForReply === post.id ? (
                        <form onSubmit={(e) => handleAnswerSubmit(post.id, e)} className="flex items-center gap-2">
                          <input
                            type="text"
                            required
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            placeholder="Write your response..."
                            className="flex-grow px-3 py-1.5 rounded-lg glass-input text-xs"
                          />
                          <button
                            type="submit"
                            className="p-1.5 rounded-lg bg-teal-400 text-slate-950 hover:bg-teal-300 transition-colors"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveQuestionIdForReply(null)}
                            className="text-slate-500 text-xs hover:text-slate-300"
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        user && (
                          <button
                            onClick={() => {
                              setActiveQuestionIdForReply(post.id);
                              setReplyContent('');
                            }}
                            className="text-xs text-teal-400 hover:text-teal-300 font-semibold cursor-pointer flex items-center gap-1"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Reply to Thread
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 glass-card rounded-2xl">
                  <p className="text-xs text-slate-400">No questions asked yet.</p>
                </div>
              )}
            </div>

            {/* Ask Question Form */}
            <div>
              <div className="glass-card rounded-2xl p-6 sticky top-24 space-y-4">
                <h3 className="text-base font-bold text-white border-b border-white/5 pb-3">Ask a Question</h3>
                {user ? (
                  <form onSubmit={handleQuestionSubmit} className="space-y-4 text-xs">
                    <div className="space-y-1">
                      <label className="text-slate-400 font-medium">Question Subject</label>
                      <input
                        type="text"
                        required
                        value={newQuestionTitle}
                        onChange={(e) => setNewQuestionTitle(e.target.value)}
                        placeholder="What is your question about?"
                        className="w-full px-3 py-2 rounded-lg glass-input text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-400 font-medium">Details</label>
                      <textarea
                        required
                        rows={4}
                        value={newQuestionContent}
                        onChange={(e) => setNewQuestionContent(e.target.value)}
                        placeholder="Provide details so others can answer..."
                        className="w-full px-3 py-2 rounded-lg glass-input text-xs resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={qaSubmitLoading}
                      className="w-full py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-lg shadow-lg shadow-indigo-500/25 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {qaSubmitLoading ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      ) : (
                        <>
                          <Plus className="h-4 w-4" />
                          Post Question
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-6 text-slate-400 leading-relaxed text-xs">
                    Please log in to ask a question in this college forum.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  MessageSquare,
  Plus,
  ThumbsUp,
  Send,
  Building,
  Star,
  Search,
  HelpCircle,
  X,
  Compass
} from 'lucide-react';

interface CollegeMin {
  id: string;
  name: string;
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
  college: {
    name: string;
    logoUrl: string | null;
  } | null;
  _count: {
    answers: number;
  };
  answers?: QAAnswer[];
}

export default function DiscussionsPage() {
  const { user } = useAuth();

  // API Data
  const [posts, setPosts] = useState<QAPost[]>([]);
  const [colleges, setColleges] = useState<CollegeMin[]>([]);
  const [loading, setLoading] = useState(true);

  // Active filters
  const [selectedCollegeId, setSelectedCollegeId] = useState('');
  const [search, setSearch] = useState('');

  // Ask Question Form
  const [showAskModal, setShowAskModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [mapCollegeId, setMapCollegeId] = useState('');
  const [askLoading, setAskLoading] = useState(false);

  // Expand Thread & Answers
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [expandedAnswers, setExpandedAnswers] = useState<QAAnswer[]>([]);
  const [answersLoading, setAnswersLoading] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  const fetchPosts = async () => {
    try {
      const url = selectedCollegeId
        ? `/api/qa?collegeId=${selectedCollegeId}`
        : '/api/qa';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [selectedCollegeId]);

  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const res = await fetch('/api/colleges?limit=50');
        if (res.ok) {
          const data = await res.json();
          setColleges(data.colleges);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchColleges();
  }, []);

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setAskLoading(true);

    try {
      const res = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          content: newContent,
          collegeId: mapCollegeId || null,
        }),
      });

      if (res.ok) {
        setNewTitle('');
        setNewContent('');
        setMapCollegeId('');
        setShowAskModal(false);
        fetchPosts();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAskLoading(false);
    }
  };

  // Expand post details & answers
  const handleExpandPost = async (postId: string) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      setExpandedAnswers([]);
      return;
    }

    setExpandedPostId(postId);
    setAnswersLoading(true);

    try {
      // Retrieve the scoped answers via specific college detail API or customized QA helper
      // For Q&A detail, we query the post specific endpoints
      const res = await fetch(`/api/colleges/any-id`); // Trick is to query details, but since answers are included, let's fetch detail for specific QA post
      // Wait, let's fetch college detail if the post belongs to one, or let's create a small route.
      // But wait! In `/api/colleges/[id]/route.ts` we returned qaPosts with answers included!
      // To get answers for a post, let's write a quick client helper or let's query the specific QA route.
      // Wait, in `src/app/api/qa/[id]/route.ts` we didn't add GET for answers, we just had POST/PUT.
      // But since we can fetch the post list, let's write a simple client query. Wait, does `/api/qa` return answers?
      // Ah! Let's check `src/app/api/qa/route.ts` - it has:
      // `posts = await db.qAPost.findMany({ include: { user, college, _count: { select: { answers: true } } } })`
      // To retrieve replies, we can fetch them via a GET route.
      // Wait, did we implement GET for `api/qa/[id]`? No.
      // But we can implement a quick fetch for answers.
      // Wait, can we fetch the college details if the post is scoped, or since we are full stack, can we add a GET handler to `src/app/api/qa/[id]/route.ts`?
      // Yes! Let's add a GET handler in `src/app/api/qa/[id]/route.ts` to return the post with all answers! That is incredibly clean and follows perfect REST.
      // Let's first make sure we can fetch it, and fallback by fetching the post details.
      const qaRes = await fetch(`/api/qa/${postId}`);
      if (qaRes.ok) {
        const qaData = await qaRes.json();
        setExpandedAnswers(qaData.post.answers);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAnswersLoading(false);
    }
  };

  const handleUpvote = async (id: string, type: 'question' | 'answer', e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      alert('Please log in to upvote');
      return;
    }

    try {
      const res = await fetch(`/api/qa/${id}?type=${type}`, {
        method: 'PUT',
      });
      if (res.ok) {
        // Reload list and expanded details
        fetchPosts();
        if (expandedPostId && type === 'answer') {
          const qaRes = await fetch(`/api/qa/${expandedPostId}`);
          if (qaRes.ok) {
            const qaData = await qaRes.json();
            setExpandedAnswers(qaData.post.answers);
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !replyContent.trim() || !expandedPostId) return;
    setReplyLoading(true);

    try {
      const res = await fetch(`/api/qa/${expandedPostId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyContent }),
      });
      if (res.ok) {
        setReplyContent('');
        // Reload answers
        const qaRes = await fetch(`/api/qa/${expandedPostId}`);
        if (qaRes.ok) {
          const qaData = await qaRes.json();
          setExpandedAnswers(qaData.post.answers);
        }
        fetchPosts();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setReplyLoading(false);
    }
  };

  // Search filter matching titles or content
  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(search.toLowerCase()) ||
    post.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 flex-grow space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div className="space-y-1.5 text-center sm:text-left">
          <h1 className="font-heading text-3xl font-extrabold text-white flex items-center gap-2 justify-center sm:justify-start">
            <MessageSquare className="h-7 w-7 text-teal-400" />
            Discussion Board
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Ask questions, exchange answers, and read reviews of courses and hostels.
          </p>
        </div>

        {user ? (
          <button
            onClick={() => setShowAskModal(true)}
            className="glow-button rounded-xl bg-teal-400 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-teal-400/20 hover:bg-teal-300 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Ask Question
          </button>
        ) : (
          <span className="text-xs text-slate-500 font-semibold">Log in to post a question</span>
        )}
      </div>

      {/* Search & Scoped College Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Search */}
        <div className="sm:col-span-2 relative flex items-center p-1.5 rounded-xl bg-slate-900/60 border border-white/10 focus-within:border-teal-400/50">
          <Search className="absolute left-3.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search discussions..."
            className="w-full bg-transparent pl-10 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
          />
        </div>

        {/* Scope College filter */}
        <select
          value={selectedCollegeId}
          onChange={(e) => setSelectedCollegeId(e.target.value)}
          className="rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:border-teal-400 focus:outline-none cursor-pointer"
        >
          <option value="">-- All Discussions --</option>
          {colleges.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name.split(' (')[0]}
            </option>
          ))}
        </select>
      </div>

      {/* Discussion List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse bg-white/5 rounded-2xl border border-white/5" />
          ))}
        </div>
      ) : filteredPosts.length > 0 ? (
        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const isExpanded = expandedPostId === post.id;
            return (
              <div
                key={post.id}
                onClick={() => handleExpandPost(post.id)}
                className={`glass-card rounded-2xl p-5 border border-white/5 shadow-xl hover:border-white/10 transition-all cursor-pointer space-y-4 ${
                  isExpanded ? 'ring-1 ring-teal-400/25' : ''
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                      <span className="font-bold text-slate-400">{post.user.name}</span>
                      <span>•</span>
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                      {post.college && (
                        <>
                          <span>•</span>
                          <span className="px-2 py-0.5 rounded bg-violet-500/10 border border-violet-500/20 text-violet-400 font-semibold flex items-center gap-1">
                            <Building className="h-2.5 w-2.5" />
                            {post.college.name.split(' (')[0]}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                      {post.title}
                    </h3>
                  </div>

                  <button
                    onClick={(e) => handleUpvote(post.id, 'question', e)}
                    className="flex items-center gap-1 rounded-lg border border-white/5 bg-slate-900 px-2 py-1 text-slate-400 hover:text-white transition-colors text-xs"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    {post.upvotes}
                  </button>
                </div>

                {/* Content */}
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  {post.content}
                </p>

                {/* Footer specs */}
                <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-white/5 pt-3 mt-1">
                  <span className="flex items-center gap-1 font-semibold text-teal-400">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {post._count.answers} Answers
                  </span>
                  <span className="text-slate-500">
                    {isExpanded ? 'Click to collapse' : 'Click to view replies'}
                  </span>
                </div>

                {/* Collapsible Answers Area */}
                {isExpanded && (
                  <div
                    onClick={(e) => e.stopPropagation()} // Stop bubbling
                    className="pt-4 border-t border-white/5 space-y-4 cursor-default"
                  >
                    {answersLoading ? (
                      <div className="h-14 animate-pulse bg-white/5 rounded-xl border border-white/5" />
                    ) : expandedAnswers.length > 0 ? (
                      <div className="space-y-2.5">
                        {expandedAnswers.map((ans) => (
                          <div key={ans.id} className="bg-slate-950/60 rounded-xl p-3 border border-white/5 space-y-1.5 text-xs">
                            <div className="flex justify-between items-center text-[10px] text-slate-500">
                              <span className="font-bold">{ans.user.name}</span>
                              <button
                                onClick={(e) => handleUpvote(ans.id, 'answer', e)}
                                className="flex items-center gap-0.5 hover:text-white transition-colors"
                              >
                                <ThumbsUp className="h-3 w-3" />
                                {ans.upvotes}
                              </button>
                            </div>
                            <p className="text-slate-300 font-sans leading-relaxed">{ans.content}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-xs text-slate-500">
                        No replies in this thread. Write the first response!
                      </div>
                    )}

                    {/* Answer Form */}
                    {user ? (
                      <form onSubmit={handleReplySubmit} className="flex items-center gap-2 pt-2">
                        <input
                          type="text"
                          required
                          value={replyContent}
                          onChange={(e) => setReplyContent(e.target.value)}
                          placeholder="Type your response to this question..."
                          className="flex-grow px-3 py-2 rounded-lg glass-input text-xs"
                        />
                        <button
                          type="submit"
                          disabled={replyLoading}
                          className="p-2 rounded-lg bg-teal-400 text-slate-950 hover:bg-teal-300 transition-colors cursor-pointer"
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      </form>
                    ) : (
                      <div className="text-center py-2 text-[10px] text-slate-500 font-medium bg-white/5 rounded-lg">
                        Log in to post replies.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 glass-card rounded-3xl border border-white/5">
          <HelpCircle className="h-10 w-10 text-slate-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-200">No Discussions Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2 leading-relaxed">
            There are no Q&A posts matching your query or selected college scope. Ask a question to start the discussion!
          </p>
        </div>
      )}

      {/* Ask Question Modal Overlay */}
      {showAskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl glass-card border border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="relative px-6 pt-6 pb-4 border-b border-white/5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="h-5 w-5 text-teal-400" />
                Ask a Question
              </h3>
              <button
                onClick={() => setShowAskModal(false)}
                className="absolute right-4 top-4 p-1 text-slate-400 hover:text-white rounded-full hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleAskSubmit} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Question Title / Subject</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. How is the placement cell at BITS Pilani?"
                  className="w-full px-3 py-2.5 rounded-lg glass-input text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Scope to College (Optional)</label>
                <select
                  value={mapCollegeId}
                  onChange={(e) => setMapCollegeId(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2.5 text-slate-300 focus:border-teal-400 focus:outline-none cursor-pointer"
                >
                  <option value="">-- General Topic --</option>
                  {colleges.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Details</label>
                <textarea
                  required
                  rows={5}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Describe your question in detail to receive structured replies..."
                  className="w-full px-3 py-2 rounded-lg glass-input text-xs resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={askLoading}
                className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-lg shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {askLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Post Question
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

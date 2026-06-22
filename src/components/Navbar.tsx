'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Compass,
  GitCompare,
  HelpCircle,
  Award,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  Lock,
  Mail,
  UserPlus,
  Bookmark,
  LayoutDashboard,
  Bell
} from 'lucide-react';

export default function Navbar() {
  const { user, login, signup, logout, isLoading } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  
  // Notifications State
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const [notificationsList, setNotificationsList] = useState([
    { id: '1', text: 'Welcome to CollegeIQ! Search, filter and compare top colleges.', time: 'Just now', read: false },
    { id: '2', text: 'New 2025 placement data has been seeded for IITs and NITs!', time: '10 mins ago', read: false },
    { id: '3', text: 'Try our Exam Rank Predictor tool to estimate admission chances.', time: '2 hours ago', read: true },
  ]);

  const handleMarkAllRead = () => {
    setNotificationsList(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };
  
  // Auth Modals
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      if (authModal === 'login') {
        const res = await login(email, password);
        if (res.success) {
          setAuthModal(null);
          resetForm();
        } else {
          setAuthError(res.error || 'Invalid credentials');
        }
      } else {
        const res = await signup(email, password, name);
        if (res.success) {
          setAuthModal(null);
          resetForm();
        } else {
          setAuthError(res.error || 'Failed to register');
        }
      }
    } catch (err) {
      setAuthError('An unexpected error occurred');
    } finally {
      setAuthLoading(false);
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setName('');
    setAuthError('');
  };

  const navLinks = [
    { href: '/colleges', label: 'Colleges', icon: Compass },
    { href: '/compare', label: 'Compare', icon: GitCompare },
    { href: '/predictor', label: 'Predictor', icon: Award },
    { href: '/discussions', label: 'Discussions', icon: HelpCircle },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 transition-all">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2">
                <span className="bg-gradient-to-r from-violet-400 to-teal-400 bg-clip-text text-2xl font-bold tracking-tight text-transparent animate-glow">
                  CollegeIQ
                </span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-teal-400 ${
                      isActive ? 'text-teal-400' : 'text-slate-300'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* User Profile / Login */}
            <div className="hidden md:flex items-center gap-4">
              {/* Notifications Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer flex items-center"
                  title="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400"></span>
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl glass-card border border-white/10 shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-3">
                      <span className="font-bold text-xs text-white">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-[10px] text-teal-400 hover:underline cursor-pointer"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {notificationsList.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs transition-colors ${
                            n.read ? 'bg-transparent hover:bg-white/5 text-slate-400' : 'bg-slate-900/60 border border-teal-500/10 text-slate-200'
                          }`}
                        >
                          <p className="leading-relaxed font-sans">{n.text}</p>
                          <span className="text-[10px] text-slate-500 block mt-1">{n.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {isLoading ? (
                <div className="h-8 w-20 animate-pulse rounded bg-slate-800" />
              ) : user ? (
                <div className="flex items-center gap-4">
                  <Link
                    href="/dashboard"
                    className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-violet-400 transition-colors"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <span className="h-4 w-px bg-white/10" />
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 font-bold text-white uppercase shadow-lg shadow-violet-600/20">
                      {user.name.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-slate-200">{user.name}</span>
                    </div>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1 text-sm text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setAuthModal('login');
                      resetForm();
                    }}
                    className="text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    Log in
                  </button>
                  <button
                    onClick={() => {
                      setAuthModal('signup');
                      resetForm();
                    }}
                    className="glow-button rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-violet-500 hover:to-indigo-500 transition-all cursor-pointer"
                  >
                    Sign up
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Actions */}
            <div className="flex md:hidden items-center gap-2">
              {/* Mobile Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer flex items-center"
                  title="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400"></span>
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl glass-card border border-white/10 shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-3">
                      <span className="font-bold text-xs text-white">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-[10px] text-teal-400 hover:underline cursor-pointer"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {notificationsList.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs transition-colors ${
                            n.read ? 'bg-transparent hover:bg-white/5 text-slate-400' : 'bg-slate-900/60 border border-teal-500/10 text-slate-200'
                          }`}
                        >
                          <p className="leading-relaxed font-sans">{n.text}</p>
                          <span className="text-[10px] text-slate-500 block mt-1">{n.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center rounded-md p-2 text-slate-400 hover:bg-slate-900 hover:text-white"
              >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isOpen && (
          <div className="md:hidden border-t border-white/5 bg-slate-950/95 backdrop-blur-lg px-2 pt-2 pb-4 space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-base font-medium ${
                    isActive
                      ? 'bg-slate-900 text-teal-400'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {link.label}
                </Link>
              );
            })}
            <div className="border-t border-white/5 my-2 pt-2" />
            {user ? (
              <div className="px-3 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-white font-bold uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-slate-200">{user.name}</span>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 text-sm text-slate-300 hover:text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="flex w-full items-center gap-2 text-sm text-rose-400"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 px-3">
                <button
                  onClick={() => {
                    setAuthModal('login');
                    setIsOpen(false);
                    resetForm();
                  }}
                  className="rounded-md border border-white/10 py-2 text-center text-sm font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Log in
                </button>
                <button
                  onClick={() => {
                    setAuthModal('signup');
                    setIsOpen(false);
                    resetForm();
                  }}
                  className="rounded-md bg-violet-600 py-2 text-center text-sm font-medium text-white hover:bg-violet-500 cursor-pointer"
                >
                  Sign up
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Auth Modal Backdrop */}
      {authModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl glass-card border border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="relative px-6 pt-6 pb-4 border-b border-white/5">
              <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                {authModal === 'login' ? (
                  <>
                    <Lock className="h-5 w-5 text-violet-400" />
                    Sign In
                  </>
                ) : (
                  <>
                    <UserPlus className="h-5 w-5 text-teal-400" />
                    Create Account
                  </>
                )}
              </h3>
              <button
                onClick={() => setAuthModal(null)}
                className="absolute right-4 top-4 p-1 text-slate-400 hover:text-white rounded-full hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
              {authError && (
                <div className="rounded-lg bg-rose-500/15 border border-rose-500/30 p-3 text-sm text-rose-300">
                  {authError}
                </div>
              )}

              {authModal === 'signup' && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-400">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3 py-2 rounded-lg glass-input text-sm"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-9 pr-3 py-2 rounded-lg glass-input text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-400">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 rounded-lg glass-input text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2 px-4 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {authLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : authModal === 'login' ? (
                  'Sign In'
                ) : (
                  'Register'
                )}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthModal(authModal === 'login' ? 'signup' : 'login');
                    setAuthError('');
                  }}
                  className="text-xs text-teal-400 hover:underline cursor-pointer"
                >
                  {authModal === 'login'
                    ? "Don't have an account? Sign up"
                    : 'Already have an account? Sign in'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

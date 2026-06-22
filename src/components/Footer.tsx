import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-[#03060c] border-t border-white/5 py-12 mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand block */}
          <div className="flex flex-col gap-3">
            <span className="bg-gradient-to-r from-violet-400 to-teal-400 bg-clip-text text-xl font-bold tracking-tight text-transparent">
              CollegeIQ
            </span>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Empowering students to search, compare, and predict their dream colleges with data-driven accuracy and community discussions.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-4">Features</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/colleges" className="hover:text-teal-400 transition-colors">
                  Search Colleges
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-teal-400 transition-colors">
                  Compare Specification
                </Link>
              </li>
              <li>
                <Link href="/predictor" className="hover:text-teal-400 transition-colors">
                  Admission Predictor
                </Link>
              </li>
              <li>
                <Link href="/discussions" className="hover:text-teal-400 transition-colors">
                  Q&A Discussion Board
                </Link>
              </li>
            </ul>
          </div>

          {/* Top Exams */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-4">Top Exams Supported</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="hover:text-teal-400 transition-all cursor-default">JEE Main & Advanced</li>
              <li className="hover:text-teal-400 transition-all cursor-default">NEET (Medical)</li>
              <li className="hover:text-teal-400 transition-all cursor-default">CAT (Management)</li>
              <li className="hover:text-teal-400 transition-all cursor-default">BITSAT (BITS Pilani)</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-4">CollegeIQ Info</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="text-slate-400">Email: contact@collegeiq.com</li>
              <li className="text-slate-400">Phone: +91 98765 43210</li>
              <li className="text-slate-400">Location: Mumbai, India</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-slate-500">
            &copy; {new Date().getFullYear()} CollegeIQ Inc. All rights reserved.
          </p>
          <div className="flex gap-4 text-[10px] text-slate-500">
            <span className="hover:text-slate-300 transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-300 transition-colors cursor-pointer">Cookie Settings</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const fontHeading = Outfit({
  variable: '--font-heading',
  subsets: ['latin'],
});

const fontSans = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'CollegeIQ | College Discovery, Search, Comparison & Predictor Platform',
  description:
    'Discover your ideal college. Search across top engineering, medical, and management institutes. Compare fees, ratings, placement statistics, and predict your admissions based on cutoffs.',
  keywords: 'college search, college admission predictor, compare colleges, JEE cutoffs, NEET cutoffs, placements, MBA packages, IITs, BITS Pilani',
  openGraph: {
    title: 'CollegeIQ - Discover Your Future College',
    description:
      'Search, compare, and predict college admissions with real-time specs, placements data, and discussions.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontHeading.variable} ${fontSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#060913] text-[#f8fafc]">
        <AuthProvider>
          {/* Global background glowing elements */}
          <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full glow-orb-1 opacity-60" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full glow-orb-2 opacity-50" />
          </div>
          
          <Navbar />
          <main className="flex-grow flex flex-col">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}

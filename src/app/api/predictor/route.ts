import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const exam = searchParams.get('exam');
    const rankStr = searchParams.get('rank');
    const category = searchParams.get('category') || 'General';

    if (!exam || !rankStr) {
      return NextResponse.json(
        { error: 'Exam and Rank parameters are required' },
        { status: 400 }
      );
    }

    const rank = parseInt(rankStr);
    if (isNaN(rank) || rank <= 0) {
      return NextResponse.json(
        { error: 'Rank must be a positive number' },
        { status: 400 }
      );
    }

    // Fetch cutoffs matching exam and category
    // For SQLite, we query cutoffs with relations
    const cutoffs = await db.cutoff.findMany({
      where: {
        exam: { equals: exam },
        category: { equals: category },
      },
      include: {
        college: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
            location: true,
            fees: true,
            rating: true,
            type: true,
          },
        },
      },
      orderBy: { closingRank: 'asc' },
    });

    // Run probability math
    const recommendations = cutoffs
      .map((cutoff) => {
        let probability: 'High' | 'Medium' | 'Low' | 'Reach' = 'Reach';
        let colorClass = 'text-red-400';

        // Example: if cutoff closing rank is 1000:
        // Rank 500: very high chance (High)
        // Rank 900: good chance (Medium)
        // Rank 1010: marginal chance (Low)
        // Rank 1200: very unlikely (Reach)
        if (rank <= cutoff.closingRank * 0.8) {
          probability = 'High';
          colorClass = 'text-emerald-400';
        } else if (rank <= cutoff.closingRank) {
          probability = 'Medium';
          colorClass = 'text-teal-400';
        } else if (rank <= cutoff.closingRank * 1.15) {
          probability = 'Low';
          colorClass = 'text-amber-400';
        } else {
          // If rank is too low, we don't display or we label as Reach
          probability = 'Reach';
          colorClass = 'text-rose-500';
        }

        return {
          id: cutoff.id,
          college: cutoff.college,
          courseName: cutoff.courseName,
          closingRank: cutoff.closingRank,
          openingRank: cutoff.openingRank,
          probability,
          colorClass,
          year: cutoff.year,
        };
      })
      // Only show options where user has at least a 'Low' or better chance, or is close (Reach)
      .filter((rec) => rec.probability !== 'Reach' || rank <= rec.closingRank * 1.25);

    // Group recommendations by college for a cleaner display on the frontend
    const groupedMap: Record<string, typeof recommendations> = {};
    recommendations.forEach((rec) => {
      if (!groupedMap[rec.college.id]) {
        groupedMap[rec.college.id] = [];
      }
      groupedMap[rec.college.id].push(rec);
    });

    const groupedRecommendations = Object.keys(groupedMap).map((collegeId) => {
      const recs = groupedMap[collegeId];
      return {
        college: recs[0].college,
        courses: recs.map((r) => ({
          id: r.id,
          name: r.courseName,
          closingRank: r.closingRank,
          openingRank: r.openingRank,
          probability: r.probability,
          colorClass: r.colorClass,
          year: r.year,
        })),
      };
    });

    return NextResponse.json({
      recommendations: groupedRecommendations,
      totalMatches: recommendations.length,
    });
  } catch (error) {
    console.error('Predictor API error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
export async function POST(req: NextRequest) {
  // Let the POST trigger same response for flexibility
  return GET(req);
}

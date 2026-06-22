import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// Get user's saved colleges and saved comparisons
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login to view saved items.' },
        { status: 401 }
      );
    }

    const [savedColleges, savedComparisons] = await Promise.all([
      db.savedCollege.findMany({
        where: { userId: user.id },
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
        orderBy: { createdAt: 'desc' },
      }),
      db.savedComparison.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    // Format saved comparisons to include college details
    const comparisonsWithDetails = await Promise.all(
      savedComparisons.map(async (comp) => {
        const ids = comp.collegeIds.split(',').filter(Boolean);
        const colleges = await db.college.findMany({
          where: { id: { in: ids } },
          select: {
            id: true,
            name: true,
            logoUrl: true,
          },
        });
        return {
          ...comp,
          colleges,
        };
      })
    );

    return NextResponse.json({
      savedColleges: savedColleges.map((sc) => sc.college),
      savedComparisons: comparisonsWithDetails,
    });
  } catch (error) {
    console.error('Fetch saved items API error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// Toggle saved college or save comparison
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login to save items.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { collegeId, action, comparisonName, collegeIds } = body;

    // Handle saving comparison
    if (action === 'save_comparison') {
      if (!collegeIds || collegeIds.length === 0) {
        return NextResponse.json(
          { error: 'Missing college IDs for comparison' },
          { status: 400 }
        );
      }

      const savedComp = await db.savedComparison.create({
        data: {
          userId: user.id,
          name: comparisonName || 'College Comparison',
          collegeIds: collegeIds.join(','),
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Comparison saved successfully',
        comparison: savedComp,
      });
    }

    // Default: Toggle saving a single college
    if (!collegeId) {
      return NextResponse.json(
        { error: 'Missing collegeId' },
        { status: 400 }
      );
    }

    // Check if already saved
    const existingSave = await db.savedCollege.findUnique({
      where: {
        userId_collegeId: {
          userId: user.id,
          collegeId,
        },
      },
    });

    if (existingSave) {
      // Unsave
      await db.savedCollege.delete({
        where: {
          userId_collegeId: {
            userId: user.id,
            collegeId,
          },
        },
      });
      return NextResponse.json({
        success: true,
        isSaved: false,
        message: 'Removed from saved colleges',
      });
    } else {
      // Save
      await db.savedCollege.create({
        data: {
          userId: user.id,
          collegeId,
        },
      });
      return NextResponse.json({
        success: true,
        isSaved: true,
        message: 'Saved to bookmarks',
      });
    }
  } catch (error) {
    console.error('Toggle saved item API error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// Handle deleting a saved comparison
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const comparisonId = searchParams.get('id');

    if (!comparisonId) {
      return NextResponse.json({ error: 'Missing comparison ID' }, { status: 400 });
    }

    await db.savedComparison.delete({
      where: {
        id: comparisonId,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Saved comparison deleted successfully',
    });
  } catch (error) {
    console.error('Delete saved comparison API error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { error: 'Missing college ID' },
        { status: 400 }
      );
    }

    // Get current user to check if saved
    const user = await getCurrentUser(req);

    // Fetch college details
    const college = await db.college.findUnique({
      where: { id },
      include: {
        courses: true,
        placements: {
          orderBy: { year: 'desc' },
        },
        reviews: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        cutoffs: {
          orderBy: { closingRank: 'asc' },
        },
        qaPosts: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                name: true,
              },
            },
            answers: {
              orderBy: { upvotes: 'desc' },
              include: {
                user: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!college) {
      return NextResponse.json(
        { error: 'College not found' },
        { status: 404 }
      );
    }

    // Check if college is saved by current user
    let isSaved = false;
    if (user) {
      const savedEntry = await db.savedCollege.findUnique({
        where: {
          userId_collegeId: {
            userId: user.id,
            collegeId: id,
          },
        },
      });
      isSaved = !!savedEntry;
    }

    return NextResponse.json({
      college,
      isSaved,
    });
  } catch (error) {
    console.error('Fetch college detail error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

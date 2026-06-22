import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// Fetch all discussion posts
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const collegeId = searchParams.get('collegeId');

    const where = collegeId ? { collegeId } : {};

    const posts = await db.qAPost.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
          },
        },
        college: {
          select: {
            name: true,
            logoUrl: true,
          },
        },
        _count: {
          select: { answers: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ posts });
  } catch (error) {
    console.error('Fetch QA posts error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// Create a new discussion post
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login to ask a question.' },
        { status: 401 }
      );
    }

    const { title, content, collegeId } = await req.json();

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const post = await db.qAPost.create({
      data: {
        userId: user.id,
        title,
        content,
        collegeId: collegeId || null,
      },
      include: {
        user: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      post,
    });
  } catch (error) {
    console.error('Create QA post error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

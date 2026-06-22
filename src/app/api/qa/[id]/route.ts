import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// Fetch a specific post with answers (GET)
export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const { id } = params;

    const post = await db.qAPost.findUnique({
      where: { id },
      include: {
        user: {
          select: { name: true },
        },
        college: {
          select: { name: true, logoUrl: true },
        },
        answers: {
          orderBy: [{ upvotes: 'desc' }, { createdAt: 'asc' }],
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (error) {
    console.error('Fetch post detail error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// Add an answer to a post (POST) or upvote a post/answer (PUT)
export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const { id: postId } = params;
    
    // Auth check
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login to reply.' },
        { status: 401 }
      );
    }

    const { content } = await req.json();

    if (!content || content.trim() === '') {
      return NextResponse.json(
        { error: 'Answer content cannot be empty' },
        { status: 400 }
      );
    }

    // Save answer
    const answer = await db.qAAnswer.create({
      data: {
        postId,
        userId: user.id,
        content,
      },
      include: {
        user: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      answer,
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// Upvote question or answer
export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const { id } = params;
    
    // Auth check
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'question'; // 'question' or 'answer'

    if (type === 'question') {
      // Upvote question
      const question = await db.qAPost.findUnique({ where: { id } });
      if (!question) {
        return NextResponse.json({ error: 'Question not found' }, { status: 404 });
      }

      const updated = await db.qAPost.update({
        where: { id },
        data: { upvotes: question.upvotes + 1 },
      });

      return NextResponse.json({ success: true, upvotes: updated.upvotes });
    } else {
      // Upvote answer
      const answer = await db.qAAnswer.findUnique({ where: { id } });
      if (!answer) {
        return NextResponse.json({ error: 'Answer not found' }, { status: 404 });
      }

      const updated = await db.qAAnswer.update({
        where: { id },
        data: { upvotes: answer.upvotes + 1 },
      });

      return NextResponse.json({ success: true, upvotes: updated.upvotes });
    }
  } catch (error) {
    console.error('Upvote API error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

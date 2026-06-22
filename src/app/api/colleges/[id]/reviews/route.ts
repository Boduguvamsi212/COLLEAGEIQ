import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const { id: collegeId } = params;
    
    // Auth check
    const user = await getCurrentUser(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please login to post a review.' },
        { status: 401 }
      );
    }

    const {
      rating,
      title,
      content,
      pros,
      cons,
      academicRating,
      placementRating,
      campusRating,
    } = await req.json();

    if (!rating || !title || !content) {
      return NextResponse.json(
        { error: 'Missing required review fields' },
        { status: 400 }
      );
    }

    // Create review
    const review = await db.review.create({
      data: {
        userId: user.id,
        collegeId,
        rating: parseFloat(rating),
        title,
        content,
        pros: pros || '',
        cons: cons || '',
        academicRating: parseFloat(academicRating || rating),
        placementRating: parseFloat(placementRating || rating),
        campusRating: parseFloat(campusRating || rating),
      },
    });

    // Recalculate average rating for the college
    const ratings = await db.review.aggregate({
      where: { collegeId },
      _avg: {
        rating: true,
      },
    });

    const averageRating = ratings._avg.rating || parseFloat(rating);

    // Update college average rating
    await db.college.update({
      where: { id: collegeId },
      data: {
        rating: parseFloat(averageRating.toFixed(1)),
      },
    });

    return NextResponse.json({
      success: true,
      review,
      newCollegeRating: averageRating.toFixed(1),
    });
  } catch (error) {
    console.error('Submit review API error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

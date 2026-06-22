import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Extract parameters
    const search = searchParams.get('search') || '';
    const types = searchParams.get('type') ? searchParams.get('type')?.split(',') : [];
    const states = searchParams.get('state') ? searchParams.get('state')?.split(',') : [];
    const minFees = parseInt(searchParams.get('minFees') || '0');
    const maxFees = parseInt(searchParams.get('maxFees') || '1500000');
    const minRating = parseFloat(searchParams.get('minRating') || '0');
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '9');
    const skip = (page - 1) * limit;

    // Build filter clause
    const where: Prisma.CollegeWhereInput = {
      AND: [
        // Search filter (name or location or state)
        search
          ? {
              OR: [
                { name: { contains: search } },
                { location: { contains: search } },
                { state: { contains: search } },
              ],
            }
          : {},
        // Type filter
        types && types.length > 0
          ? { type: { in: types } }
          : {},
        // State filter
        states && states.length > 0
          ? { state: { in: states } }
          : {},
        // Fees filter
        {
          fees: {
            gte: minFees,
            lte: maxFees,
          },
        },
        // Rating filter
        {
          rating: {
            gte: minRating,
          },
        },
      ],
    };

    // Query database
    const [colleges, total] = await Promise.all([
      db.college.findMany({
        where,
        skip,
        take: limit,
        orderBy: { rating: 'desc' },
        include: {
          courses: {
            select: {
              degree: true,
              name: true,
            },
          },
        },
      }),
      db.college.count({ where }),
    ]);

    // Extract unique filter choices dynamically for the frontend to populate filters
    const [allTypes, allStates] = await Promise.all([
      db.college.findMany({ select: { type: true }, distinct: ['type'] }),
      db.college.findMany({ select: { state: true }, distinct: ['state'] }),
    ]);

    return NextResponse.json({
      colleges,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      metadata: {
        types: allTypes.map((c) => c.type),
        states: allStates.map((c) => c.state),
      },
    });
  } catch (error) {
    console.error('Fetch colleges API error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

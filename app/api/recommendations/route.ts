import { NextRequest, NextResponse } from 'next/server';
import { generateRecommendations } from '@/lib/ai';
import { getGenres } from '@/lib/tmdb';
import type { UserPreferences } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { personA, personB } = body as {
      personA: UserPreferences;
      personB: UserPreferences;
    };

    if (!personA || !personB) {
      return NextResponse.json(
        { error: 'Both person A and B preferences are required' },
        { status: 400 }
      );
    }

    // Get genres for context
    const genres = await getGenres();

    // Generate recommendations
    const result = await generateRecommendations(personA, personB, genres);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}

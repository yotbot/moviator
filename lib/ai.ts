import Anthropic from '@anthropic-ai/sdk';
import type { UserPreferences, Movie, AIRecommendation, TMDBGenre } from '@/types';
import { discoverMovies, getMovieDetails, getGenreNames } from './tmdb';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || ''
});

export type RecommendationResult = {
  movies: Movie[];
  reasoning: string;
};

export async function generateRecommendations(
  personA: UserPreferences,
  personB: UserPreferences,
  allGenres: TMDBGenre[]
): Promise<RecommendationResult> {
  // Step 1: Find common ground and build movie candidate pool
  const commonGenres = personA.genres.filter((id) => personB.genres.includes(id));
  const allPreferredGenres = [...new Set([...personA.genres, ...personB.genres])];

  // Exclude genres that either person wants to avoid
  const excludedGenres = [
    ...(personA.avoidGenres || []),
    ...(personB.avoidGenres || [])
  ];

  // Use the more restrictive runtime preference
  const maxRuntime = personA.runtimeMax && personB.runtimeMax
    ? Math.min(personA.runtimeMax, personB.runtimeMax)
    : personA.runtimeMax || personB.runtimeMax;

  // Fetch movie candidates from TMDB
  const candidates = await discoverMovies({
    genres: commonGenres.length > 0 ? commonGenres : allPreferredGenres,
    excludeGenres: excludedGenres,
    maxRuntime,
    minRating: 6.5 // Only recommend well-rated movies
  });

  // Take top 15 candidates based on popularity
  const topCandidates = candidates.slice(0, 15);

  // Step 2: Use Claude to analyze and select best matches
  const candidatesInfo = topCandidates.map((movie) => ({
    id: movie.id,
    title: movie.title,
    overview: movie.overview,
    genres: getGenreNames(movie.genres, allGenres),
    rating: movie.voteAverage,
    releaseYear: movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'N/A'
  }));

  const prompt = `You are an expert movie recommendation system helping a couple find movies they'll both enjoy.

Person A (${personA.name}):
- Favorite genres: ${getGenreNames(personA.genres, allGenres).join(', ')}
- Mood: ${personA.mood}
- Avoid: ${personA.avoidGenres && personA.avoidGenres.length > 0 ? getGenreNames(personA.avoidGenres, allGenres).join(', ') : 'None'}

Person B (${personB.name}):
- Favorite genres: ${getGenreNames(personB.genres, allGenres).join(', ')}
- Mood: ${personB.mood}
- Avoid: ${personB.avoidGenres && personB.avoidGenres.length > 0 ? getGenreNames(personB.avoidGenres, allGenres).join(', ') : 'None'}

Here are ${topCandidates.length} movie candidates:
${JSON.stringify(candidatesInfo, null, 2)}

Please analyze these candidates and select the top 6 movies that would work best for BOTH people. For each recommendation, explain specifically why it bridges their different tastes and moods.

Return your response as a JSON object with this exact structure:
{
  "recommendations": [
    {
      "movieId": 123,
      "explanation": "A 2-3 sentence explanation of why this movie works for both people",
      "matchScore": 95
    }
  ],
  "reasoning": "A brief paragraph explaining your overall approach to matching their preferences"
}

Focus on finding genuine compromises that honor both people's preferences. Be specific about which elements appeal to each person.`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    });

    // Extract JSON from Claude's response
    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error('Failed to parse AI response');
    }

    const aiResponse = JSON.parse(jsonMatch[0]) as {
      recommendations: AIRecommendation[];
      reasoning: string;
    };

    // Fetch full details for recommended movies and add AI explanations
    const recommendedMovies = await Promise.all(
      aiResponse.recommendations.map(async (rec) => {
        const movie = await getMovieDetails(rec.movieId);
        return {
          ...movie,
          aiExplanation: rec.explanation
        };
      })
    );

    return {
      movies: recommendedMovies,
      reasoning: aiResponse.reasoning
    };
  } catch (error) {
    console.error('Error generating recommendations:', error);

    // Fallback: return top candidates without AI explanations
    return {
      movies: topCandidates.slice(0, 6).map((movie) => ({
        ...movie,
        aiExplanation: 'A great choice based on your combined preferences!'
      })),
      reasoning: 'We found these popular movies that match your genre preferences.'
    };
  }
}

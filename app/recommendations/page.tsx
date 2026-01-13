'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import MovieCard from '@/components/MovieCard';
import { getSession, updateSession, clearSession } from '@/lib/session';
import { getGenres } from '@/lib/tmdb';
import type { Movie, TMDBGenre, SessionState } from '@/types';

type RecommendationResult = {
  movies: Movie[];
  reasoning: string;
};

export default function RecommendationsPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);
  const [genres, setGenres] = useState<TMDBGenre[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [reasoning, setReasoning] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const currentSession = getSession();

    // Check if both preferences are filled
    if (!currentSession?.personA || !currentSession?.personB) {
      router.push('/preferences');
      return;
    }

    setSession(currentSession);

    // Load genres
    getGenres().then(setGenres);

    // Check if we already have recommendations in session
    if (currentSession.recommendations && currentSession.recommendations.length > 0) {
      setRecommendations(currentSession.recommendations);
      setLoading(false);
      return;
    }

    // Generate new recommendations
    generateRecommendations(currentSession);
  }, [router]);

  const generateRecommendations = async (currentSession: SessionState) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personA: currentSession.personA,
          personB: currentSession.personB
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate recommendations');
      }

      const result: RecommendationResult = await response.json();

      setRecommendations(result.movies);
      setReasoning(result.reasoning);

      // Save recommendations to session
      updateSession({ recommendations: result.movies });
    } catch (err) {
      console.error('Error:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartOver = () => {
    clearSession();
    router.push('/');
  };

  const handleEditPreferences = () => {
    router.push('/preferences');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center max-w-md px-4">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-purple-200 dark:border-purple-900 rounded-full" />
            <div className="absolute inset-0 border-4 border-transparent border-t-purple-600 rounded-full animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Finding Your Perfect Matches
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            Our AI is analyzing your preferences and discovering movies you'll both love...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Oops! Something went wrong
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm font-semibold mb-4">
            <span>✓</span>
            <span>Matches Found!</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Your Movie Matches
          </h1>
          {session?.personA && session?.personB && (
            <p className="text-zinc-600 dark:text-zinc-400 text-lg">
              Perfect for {session.personA.name} and {session.personB.name}
            </p>
          )}
        </div>

        {/* AI Reasoning */}
        {reasoning && (
          <div className="mb-8 p-6 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
            <h2 className="text-sm font-semibold text-purple-900 dark:text-purple-300 mb-2">
              How we matched you:
            </h2>
            <p className="text-purple-800 dark:text-purple-200">{reasoning}</p>
          </div>
        )}

        {/* Movie Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {recommendations.map((movie) => (
            <MovieCard key={movie.id} movie={movie} genres={genres} showExplanation={true} />
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={handleEditPreferences}
            className="w-full sm:w-auto px-6 py-3 rounded-lg border-2 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Edit Preferences
          </button>
          <button
            onClick={handleStartOver}
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 transition-colors"
          >
            Start Over
          </button>
        </div>

        {/* Share prompt */}
        <div className="mt-12 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Found this helpful? Share Moviator with other couples!
          </p>
        </div>
      </div>
    </div>
  );
}

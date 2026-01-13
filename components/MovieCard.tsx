'use client';

import Image from 'next/image';
import type { Movie, TMDBGenre } from '@/types';
import { getPosterUrl, getGenreNames } from '@/lib/tmdb';

type MovieCardProps = {
  movie: Movie;
  genres?: TMDBGenre[];
  showExplanation?: boolean;
};

export default function MovieCard({ movie, genres = [], showExplanation = false }: MovieCardProps) {
  const posterUrl = getPosterUrl(movie.posterPath, 'w500');
  const releaseYear = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : 'N/A';
  const rating = movie.voteAverage.toFixed(1);
  const genreNames = getGenreNames(movie.genres, genres);

  return (
    <div className="group relative overflow-hidden rounded-lg bg-white dark:bg-zinc-900 shadow-md transition-all hover:shadow-xl hover:scale-[1.02]">
      {/* Poster Image */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800">
        {posterUrl ? (
          <Image
            src={posterUrl}
            alt={movie.title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-zinc-400">
            <span className="text-4xl">🎬</span>
          </div>
        )}

        {/* Rating Badge */}
        <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          <span className="text-yellow-400">★</span>
          <span>{rating}</span>
        </div>
      </div>

      {/* Movie Info */}
      <div className="p-4">
        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 line-clamp-2 mb-1">
          {movie.title}
        </h3>

        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-2">
          {releaseYear}
        </p>

        {genreNames.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {genreNames.slice(0, 3).map((genre) => (
              <span
                key={genre}
                className="text-xs px-2 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
              >
                {genre}
              </span>
            ))}
          </div>
        )}

        {movie.overview && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3">
            {movie.overview}
          </p>
        )}

        {/* AI Explanation (for recommendation results) */}
        {showExplanation && movie.aiExplanation && (
          <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-700">
            <p className="text-xs font-semibold text-purple-600 dark:text-purple-400 mb-1">
              Why this works:
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {movie.aiExplanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import type { Movie, TMDBGenre } from '@/types';
import { getPosterUrl, getGenreNames } from '@/lib/tmdb';

type MovieSwiperProps = {
  movies: Movie[];
  genres: TMDBGenre[];
  onComplete: (likedMovies: Movie[], dislikedMovies: Movie[]) => void;
  onSkip: () => void;
};

export default function MovieSwiper({ movies, genres, onComplete, onSkip }: MovieSwiperProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likedMovies, setLikedMovies] = useState<Movie[]>([]);
  const [dislikedMovies, setDislikedMovies] = useState<Movie[]>([]);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const currentMovie = movies[currentIndex];
  const progress = Math.min(currentIndex, movies.length);
  const progressPercent = (progress / movies.length) * 100;

  useEffect(() => {
    if (currentIndex >= movies.length && movies.length > 0) {
      onComplete(likedMovies, dislikedMovies);
    }
  }, [currentIndex, movies.length, likedMovies, dislikedMovies, onComplete]);

  const handleLike = () => {
    if (!currentMovie) return;
    setLikedMovies([...likedMovies, currentMovie]);
    setCurrentIndex(currentIndex + 1);
    setDragOffset({ x: 0, y: 0 });
  };

  const handleDislike = () => {
    if (!currentMovie) return;
    setDislikedMovies([...dislikedMovies, currentMovie]);
    setCurrentIndex(currentIndex + 1);
    setDragOffset({ x: 0, y: 0 });
  };

  const handleDragStart = (clientX: number, clientY: number) => {
    setDragStart({ x: clientX, y: clientY });
    setIsDragging(true);
  };

  const handleDragMove = (clientX: number, clientY: number) => {
    if (!dragStart) return;
    const offsetX = clientX - dragStart.x;
    const offsetY = clientY - dragStart.y;
    setDragOffset({ x: offsetX, y: offsetY });
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    if (Math.abs(dragOffset.x) > 100) {
      if (dragOffset.x > 0) {
        handleLike();
      } else {
        handleDislike();
      }
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
    setDragStart(null);
  };

  if (currentIndex >= movies.length) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">✨</div>
        <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
          All done!
        </h3>
        <p className="text-zinc-600 dark:text-zinc-400">
          Analyzing your preferences...
        </p>
      </div>
    );
  }

  if (!currentMovie) return null;

  const posterUrl = getPosterUrl(currentMovie.posterPath, 'w500');
  const releaseYear = currentMovie.releaseDate ? new Date(currentMovie.releaseDate).getFullYear() : 'N/A';
  const genreNames = getGenreNames(currentMovie.genres, genres);

  const rotation = dragOffset.x / 20;
  const opacity = 1 - Math.abs(dragOffset.x) / 500;

  return (
    <div className="max-w-md mx-auto">
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            {progress} of {movies.length} movies
          </span>
          <button
            onClick={onSkip}
            className="text-sm text-purple-600 dark:text-purple-400 hover:underline"
          >
            Skip this step
          </button>
        </div>
        <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-600 to-pink-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Swipe Card Stack */}
      <div className="relative h-[500px] mb-6">
        {/* Next card preview */}
        {movies[currentIndex + 1] && (
          <div className="absolute inset-0 bg-white dark:bg-zinc-900 rounded-2xl shadow-lg scale-95 opacity-50" />
        )}

        {/* Current card */}
        <div
          ref={cardRef}
          className="absolute inset-0 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl cursor-grab active:cursor-grabbing touch-none"
          style={{
            transform: `translateX(${dragOffset.x}px) translateY(${dragOffset.y}px) rotate(${rotation}deg)`,
            opacity,
            transition: isDragging ? 'none' : 'transform 0.3s ease, opacity 0.3s ease'
          }}
          onMouseDown={(e) => handleDragStart(e.clientX, e.clientY)}
          onMouseMove={(e) => isDragging && handleDragMove(e.clientX, e.clientY)}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          onTouchStart={(e) => handleDragStart(e.touches[0].clientX, e.touches[0].clientY)}
          onTouchMove={(e) => isDragging && handleDragMove(e.touches[0].clientX, e.touches[0].clientY)}
          onTouchEnd={handleDragEnd}
        >
          {/* Like/Dislike Indicators */}
          {dragOffset.x > 30 && (
            <div className="absolute top-8 right-8 z-10 px-6 py-3 bg-green-500 text-white text-2xl font-bold rounded-lg rotate-12 border-4 border-green-600">
              LIKE
            </div>
          )}
          {dragOffset.x < -30 && (
            <div className="absolute top-8 left-8 z-10 px-6 py-3 bg-red-500 text-white text-2xl font-bold rounded-lg -rotate-12 border-4 border-red-600">
              NOPE
            </div>
          )}

          {/* Movie Poster */}
          <div className="relative w-full h-[350px] rounded-t-2xl overflow-hidden bg-zinc-200 dark:bg-zinc-800">
            {posterUrl ? (
              <Image
                src={posterUrl}
                alt={currentMovie.title}
                fill
                className="object-cover"
                sizes="500px"
                priority
              />
            ) : (
              <div className="flex items-center justify-center h-full text-8xl">
                🎬
              </div>
            )}
          </div>

          {/* Movie Info */}
          <div className="p-6">
            <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-1">
              {currentMovie.title}
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400 mb-3">
              {releaseYear} · ★ {currentMovie.voteAverage.toFixed(1)}
            </p>

            {genreNames.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {genreNames.slice(0, 3).map((genre) => (
                  <span
                    key={genre}
                    className="px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm font-medium"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
              {currentMovie.overview}
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-6">
        <button
          onClick={handleDislike}
          className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center text-2xl"
          aria-label="Dislike"
        >
          ✕
        </button>

        <button
          onClick={() => setCurrentIndex(currentIndex + 1)}
          className="w-12 h-12 rounded-full bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-400 shadow transition-all hover:scale-110 flex items-center justify-center"
          aria-label="Skip"
        >
          →
        </button>

        <button
          onClick={handleLike}
          className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center text-2xl"
          aria-label="Like"
        >
          ♥
        </button>
      </div>

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400 mt-4">
        Swipe right to like, left to pass, or use the buttons
      </p>
    </div>
  );
}

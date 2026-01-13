// Core types for Moviator

export type UserPreferences = {
  name: string;
  genres: number[];
  mood: string;
  avoidGenres?: number[];
  runtimeMax?: number;
};

export type SessionState = {
  sessionId: string;
  personA: UserPreferences | null;
  personB: UserPreferences | null;
  recommendations?: Movie[];
  createdAt: string;
};

export type Movie = {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string;
  voteAverage: number;
  voteCount: number;
  genres: number[];
  runtime?: number;
  aiExplanation?: string; // Why this movie works for both people
};

export type TMDBMovie = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  runtime?: number;
};

export type TMDBGenre = {
  id: number;
  name: string;
};

export type AIRecommendation = {
  movieId: number;
  explanation: string;
  matchScore: number;
};

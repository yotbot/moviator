import type { TMDBMovie, TMDBGenre, Movie } from "@/types";

const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

// In-memory cache for genre list (rarely changes)
let genreCache: TMDBGenre[] | null = null;

export class TMDBError extends Error {
  constructor(message: string, public statusCode?: number) {
    super(message);
    this.name = "TMDBError";
  }
}

async function fetchTMDB<T>(
  endpoint: string,
  params: Record<string, string> = {}
): Promise<T> {
  if (!TMDB_API_KEY) {
    throw new TMDBError("TMDB API key is not configured");
  }

  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.append("api_key", TMDB_API_KEY);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });

  const response = await fetch(url.toString(), {
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    throw new TMDBError(
      `TMDB API error: ${response.statusText}`,
      response.status
    );
  }

  return response.json();
}

export async function getGenres(): Promise<TMDBGenre[]> {
  if (genreCache) {
    return genreCache;
  }

  const data = await fetchTMDB<{ genres: TMDBGenre[] }>("/genre/movie/list");
  genreCache = data.genres;
  return data.genres;
}

export async function getPopularMovies(page: number = 1): Promise<Movie[]> {
  const data = await fetchTMDB<{ results: TMDBMovie[] }>("/movie/popular", {
    page: page.toString(),
    language: "en-US",
  });

  return data.results.map(transformTMDBMovie);
}

export async function getTrendingMovies(
  timeWindow: "day" | "week" = "week"
): Promise<Movie[]> {
  const data = await fetchTMDB<{ results: TMDBMovie[] }>(
    `/trending/movie/${timeWindow}`
  );
  return data.results.map(transformTMDBMovie);
}

export async function searchMovies(
  query: string,
  page: number = 1
): Promise<Movie[]> {
  const data = await fetchTMDB<{ results: TMDBMovie[] }>("/search/movie", {
    query,
    page: page.toString(),
    language: "en-US",
  });

  return data.results.map(transformTMDBMovie);
}

export async function getMovieDetails(movieId: number): Promise<Movie> {
  const data = await fetchTMDB<
    TMDBMovie & { runtime: number; genres: TMDBGenre[] }
  >(`/movie/${movieId}`, { language: "en-US" });

  return {
    id: data.id,
    title: data.title,
    overview: data.overview,
    posterPath: data.poster_path,
    backdropPath: data.backdrop_path,
    releaseDate: data.release_date,
    voteAverage: data.vote_average,
    voteCount: data.vote_count,
    genres: data.genres.map((g) => g.id),
    runtime: data.runtime,
  };
}

export async function discoverMovies(params: {
  genres?: number[];
  excludeGenres?: number[];
  minRating?: number;
  maxRuntime?: number;
  page?: number;
}): Promise<Movie[]> {
  const queryParams: Record<string, string> = {
    language: "en-US",
    sort_by: "popularity.desc",
    include_adult: "false",
    include_video: "false",
    page: (params.page || 1).toString(),
  };

  if (params.genres && params.genres.length > 0) {
    queryParams.with_genres = params.genres.join(",");
  }

  if (params.excludeGenres && params.excludeGenres.length > 0) {
    queryParams.without_genres = params.excludeGenres.join(",");
  }

  if (params.minRating) {
    queryParams["vote_average.gte"] = params.minRating.toString();
  }

  if (params.maxRuntime) {
    queryParams["with_runtime.lte"] = params.maxRuntime.toString();
  }

  const data = await fetchTMDB<{ results: TMDBMovie[] }>(
    "/discover/movie",
    queryParams
  );
  return data.results.map(transformTMDBMovie);
}

// Helper functions
function transformTMDBMovie(movie: TMDBMovie): Movie {
  return {
    id: movie.id,
    title: movie.title,
    overview: movie.overview,
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    releaseDate: movie.release_date,
    voteAverage: movie.vote_average,
    voteCount: movie.vote_count,
    genres: movie.genre_ids || [],
    runtime: movie.runtime,
  };
}

export function getPosterUrl(
  path: string | null,
  size: "w200" | "w300" | "w500" | "original" = "w500"
): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getBackdropUrl(
  path: string | null,
  size: "w300" | "w780" | "w1280" | "original" = "w1280"
): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getGenreNames(
  genreIds: number[],
  allGenres: TMDBGenre[]
): string[] {
  return genreIds
    .map((id) => allGenres.find((g) => g.id === id)?.name)
    .filter((name): name is string => name !== undefined);
}

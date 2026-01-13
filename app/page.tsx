import Hero from '@/components/Hero';
import MovieCard from '@/components/MovieCard';
import { getPopularMovies, getGenres } from '@/lib/tmdb';

export default async function Home() {
  // Fetch popular movies and genres for the homepage
  const [movies, genres] = await Promise.all([
    getPopularMovies(1),
    getGenres()
  ]);

  // Take first 12 movies for the grid
  const featuredMovies = movies.slice(0, 12);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Hero />

      {/* Popular Movies Section */}
      <section id="popular-movies" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Popular Movies for Couples
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            Check out what's trending and get inspired for your next movie night
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {featuredMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} genres={genres} />
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-zinc-600 dark:text-zinc-400 mb-4">
            Ready to find your perfect match?
          </p>
          <a
            href="/preferences"
            className="inline-block px-8 py-3 bg-purple-600 text-white rounded-full font-semibold hover:bg-purple-700 transition-colors"
          >
            Get Personalized Recommendations
          </a>
        </div>
      </section>
    </div>
  );
}

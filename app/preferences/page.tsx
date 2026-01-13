"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PreferenceForm from "@/components/PreferenceForm";
import MovieSwiper from "@/components/MovieSwiper";
import { getGenres, getTrendingMovies } from "@/lib/tmdb";
import {
  getSession,
  setPersonAPreferences,
  setPersonBPreferences,
} from "@/lib/session";
import type { UserPreferences, TMDBGenre, Movie } from "@/types";

export default function PreferencesPage() {
  const router = useRouter();
  const [currentPerson, setCurrentPerson] = useState<"A" | "B">("A");
  const [currentStep, setCurrentStep] = useState<"swipe" | "form">("swipe");
  const [genres, setGenres] = useState<TMDBGenre[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(getSession());
  const [swipedLikes, setSwipedLikes] = useState<Movie[]>([]);

  useEffect(() => {
    // Load genres and movies in parallel
    Promise.all([getGenres(), getTrendingMovies('week')])
      .then(([genresData, moviesData]) => {
        setGenres(genresData);
        setMovies(moviesData.slice(0, 10)); // Show 10 movies to swipe
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error loading data:', error);
        setLoading(false);
      });

    // Check if Person A already filled out preferences
    const currentSession = getSession();
    if (currentSession?.personA && !currentSession?.personB) {
      setCurrentPerson("B");
      setCurrentStep("swipe"); // Reset to swipe for person B
    }
  }, []);

  const handleSwipeComplete = (likedMovies: Movie[], dislikedMovies: Movie[]) => {
    setSwipedLikes(likedMovies);
    setCurrentStep("form");
  };

  const handleSkipSwipe = () => {
    setSwipedLikes([]);
    setCurrentStep("form");
  };

  const handlePersonASubmit = (preferences: UserPreferences) => {
    // Enhance preferences with genres from swiped movies
    const swipedGenres = swipedLikes.flatMap(movie => movie.genres);
    const uniqueGenres = [...new Set([...preferences.genres, ...swipedGenres])];

    const enhancedPreferences = {
      ...preferences,
      genres: uniqueGenres
    };

    setPersonAPreferences(enhancedPreferences);
    setSession(getSession());
    setCurrentPerson("B");
    setCurrentStep("swipe"); // Reset to swipe for person B
    setSwipedLikes([]); // Clear swiped likes for person B
  };

  const handlePersonBSubmit = (preferences: UserPreferences) => {
    // Enhance preferences with genres from swiped movies
    const swipedGenres = swipedLikes.flatMap(movie => movie.genres);
    const uniqueGenres = [...new Set([...preferences.genres, ...swipedGenres])];

    const enhancedPreferences = {
      ...preferences,
      genres: uniqueGenres
    };

    setPersonBPreferences(enhancedPreferences);
    // Redirect to recommendations page
    router.push("/recommendations");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4" />
          <p className="text-zinc-600 dark:text-zinc-400">
            Loading preferences...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full text-sm font-semibold mb-4">
            {currentPerson === "A" ? "Person A" : "Person B"} · {currentStep === "swipe" ? "Swipe" : "Details"}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            {currentStep === "swipe"
              ? `${currentPerson === "A" ? "Person A" : session?.personA?.name || "Person B"}, Rate Some Movies`
              : `${currentPerson === "A" ? "Person A" : session?.personA?.name || "Person B"}'s Preferences`
            }
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            {currentStep === "swipe"
              ? "Swipe right on movies you like to help us understand your taste"
              : "Fill in a few more details to complete your profile"
            }
          </p>
        </div>

        {/* Content */}
        {currentStep === "swipe" ? (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-6 sm:p-8">
            <MovieSwiper
              movies={movies}
              genres={genres}
              onComplete={handleSwipeComplete}
              onSkip={handleSkipSwipe}
            />
          </div>
        ) : (
          <>
            {/* Progress Indicator */}
            <div className="flex gap-2 mb-8">
              <div
                className={`flex-1 h-2 rounded-full ${
                  currentPerson === "A" || session?.personA
                    ? "bg-purple-600"
                    : "bg-zinc-200 dark:bg-zinc-800"
                }`}
              />
              <div
                className={`flex-1 h-2 rounded-full ${
                  currentPerson === "B"
                    ? "bg-purple-600"
                    : "bg-zinc-200 dark:bg-zinc-800"
                }`}
              />
            </div>

            {/* Form Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-6 sm:p-8">
              {currentPerson === "A" ? (
                <PreferenceForm
                  key="person-a"
                  person="A"
                  genres={genres}
                  onSubmit={handlePersonASubmit}
                  existingPreferences={session?.personA}
                />
              ) : (
                <PreferenceForm
                  key="person-b"
                  person="B"
                  genres={genres}
                  onSubmit={handlePersonBSubmit}
                  existingPreferences={session?.personB}
                />
              )}
            </div>
          </>
        )}

        {/* Helper Text */}
        {currentPerson === "B" && currentStep === "form" && (
          <div className="mt-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <p className="text-sm text-purple-800 dark:text-purple-300">
              <strong>Tip:</strong> Be honest about your preferences! Our AI
              works best when it knows what you both truly enjoy.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

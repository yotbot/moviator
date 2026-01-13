'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { UserPreferences, TMDBGenre } from '@/types';

type PreferenceFormProps = {
  person: 'A' | 'B';
  genres: TMDBGenre[];
  onSubmit: (preferences: UserPreferences) => void;
  existingPreferences?: UserPreferences | null;
};

const MOODS = [
  { value: 'lighthearted', label: 'Lighthearted & Fun', emoji: '😄' },
  { value: 'thrilling', label: 'Thrilling & Intense', emoji: '😱' },
  { value: 'romantic', label: 'Romantic & Sweet', emoji: '💕' },
  { value: 'thoughtful', label: 'Thoughtful & Deep', emoji: '🤔' },
  { value: 'relaxing', label: 'Relaxing & Cozy', emoji: '😌' },
  { value: 'adventurous', label: 'Adventurous & Epic', emoji: '🗺️' }
];

export default function PreferenceForm({
  person,
  genres,
  onSubmit,
  existingPreferences
}: PreferenceFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<UserPreferences>(
    existingPreferences || {
      name: '',
      genres: [],
      mood: '',
      avoidGenres: [],
      runtimeMax: undefined
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.genres.length > 0 && formData.mood) {
      onSubmit(formData);
    }
  };

  const toggleGenre = (genreId: number) => {
    setFormData((prev) => ({
      ...prev,
      genres: prev.genres.includes(genreId)
        ? prev.genres.filter((id) => id !== genreId)
        : [...prev.genres, genreId]
    }));
  };

  const toggleAvoidGenre = (genreId: number) => {
    setFormData((prev) => ({
      ...prev,
      avoidGenres: prev.avoidGenres?.includes(genreId)
        ? prev.avoidGenres.filter((id) => id !== genreId)
        : [...(prev.avoidGenres || []), genreId]
    }));
  };

  const isValid = formData.name && formData.genres.length > 0 && formData.mood;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Name Input */}
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-2"
        >
          What's your name?
        </label>
        <input
          id="name"
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder={`Person ${person}'s name`}
          className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          required
        />
      </div>

      {/* Favorite Genres */}
      <div>
        <label className="block text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-3">
          What genres do you enjoy? <span className="text-zinc-500">(Select at least one)</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {genres.map((genre) => (
            <button
              key={genre.id}
              type="button"
              onClick={() => toggleGenre(genre.id)}
              className={`px-4 py-2 rounded-lg border-2 transition-all ${
                formData.genres.includes(genre.id)
                  ? 'border-purple-500 bg-purple-500 text-white'
                  : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 hover:border-purple-300'
              }`}
            >
              {genre.name}
            </button>
          ))}
        </div>
      </div>

      {/* Mood Selection */}
      <div>
        <label className="block text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-3">
          What's your mood tonight?
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {MOODS.map((mood) => (
            <button
              key={mood.value}
              type="button"
              onClick={() => setFormData({ ...formData, mood: mood.value })}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all ${
                formData.mood === mood.value
                  ? 'border-purple-500 bg-purple-500 text-white'
                  : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 hover:border-purple-300'
              }`}
            >
              <span className="text-2xl">{mood.emoji}</span>
              <span className="font-medium">{mood.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Genres to Avoid (Optional) */}
      <div>
        <label className="block text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-3">
          Any genres you want to avoid? <span className="text-zinc-500">(Optional)</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {genres.map((genre) => (
            <button
              key={`avoid-${genre.id}`}
              type="button"
              onClick={() => toggleAvoidGenre(genre.id)}
              className={`px-4 py-2 rounded-lg border-2 transition-all ${
                formData.avoidGenres?.includes(genre.id)
                  ? 'border-red-500 bg-red-500 text-white'
                  : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 hover:border-red-300'
              }`}
            >
              {genre.name}
            </button>
          ))}
        </div>
      </div>

      {/* Runtime Preference (Optional) */}
      <div>
        <label
          htmlFor="runtime"
          className="block text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-2"
        >
          Maximum movie length? <span className="text-zinc-500">(Optional)</span>
        </label>
        <select
          id="runtime"
          value={formData.runtimeMax || ''}
          onChange={(e) =>
            setFormData({
              ...formData,
              runtimeMax: e.target.value ? parseInt(e.target.value) : undefined
            })
          }
          className="w-full px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="">No preference</option>
          <option value="90">90 minutes or less</option>
          <option value="120">2 hours or less</option>
          <option value="150">2.5 hours or less</option>
          <option value="180">3 hours or less</option>
        </select>
      </div>

      {/* Submit Button */}
      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 rounded-lg border-2 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-50 font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          Back
        </button>
        <button
          type="submit"
          disabled={!isValid}
          className="flex-1 px-6 py-3 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 disabled:bg-zinc-400 disabled:cursor-not-allowed transition-colors"
        >
          {person === 'A' ? 'Continue to Person B' : 'Get Recommendations'}
        </button>
      </div>
    </form>
  );
}

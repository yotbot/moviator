'use client';

import Link from 'next/link';

export default function Hero() {
  return (
    <div className="w-full bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
            Find Movies You'll{' '}
            <span className="text-yellow-300">Both</span> Love
          </h1>

          <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto mb-8">
            No more endless scrolling or compromises. Moviator uses AI to find the perfect
            movies that match both your tastes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/preferences"
              className="w-full sm:w-auto px-8 py-4 bg-white text-purple-600 rounded-full font-semibold text-lg hover:bg-yellow-300 hover:text-purple-700 transition-all hover:scale-105 shadow-lg"
            >
              Start Matching
            </Link>

            <button
              onClick={() => {
                const element = document.getElementById('popular-movies');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white text-white rounded-full font-semibold text-lg hover:bg-white hover:text-purple-600 transition-all"
            >
              Browse Popular
            </button>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row gap-8 sm:gap-12 justify-center text-sm">
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">🎬</span>
              <span>AI-Powered Matching</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">💑</span>
              <span>Perfect for Couples</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-2xl">⚡</span>
              <span>No Sign-Up Required</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

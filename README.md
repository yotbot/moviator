# 🎬 Moviator

An AI-powered movie recommendation app that helps couples find movies they'll both enjoy. Moviator acts as a "mediator" between two different taste profiles, using AI to suggest perfect compromise candidates with personalized explanations.

## ✨ Features

- **AI-Powered Matching**: Uses Claude AI to analyze both people's preferences and find movies that genuinely work for both
- **Personalized Explanations**: Each recommendation includes specific reasons why it bridges both tastes
- **TMDB Integration**: Access to comprehensive movie data, ratings, and posters
- **Session Persistence**: Preferences are saved locally so you can return anytime
- **Mobile-First Design**: Beautiful, responsive interface perfect for couch browsing
- **No Sign-Up Required**: Start matching immediately

## 🚀 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **AI**: Anthropic Claude API (Sonnet 3.5)
- **Movie Data**: The Movie Database (TMDB) API
- **State**: localStorage (session persistence)
- **Deployment**: Vercel-ready

## 📋 Prerequisites

Before running this project, you'll need:

1. **Node.js** 18+ installed
2. **TMDB API Key** - Get one at [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
3. **Anthropic API Key** - Get one at [console.anthropic.com](https://console.anthropic.com/)

## 🛠️ Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd moviator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy the example file and add your API keys:
   ```bash
   cp .env.local.example .env.local
   ```

   Then edit `.env.local` and add your keys:
   ```env
   NEXT_PUBLIC_TMDB_API_KEY=your_tmdb_api_key_here
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
moviator/
├── app/
│   ├── page.tsx                    # Homepage with popular movies
│   ├── preferences/
│   │   └── page.tsx                # Preference collection flow
│   ├── recommendations/
│   │   └── page.tsx                # Results page
│   └── api/
│       └── recommendations/
│           └── route.ts            # API route for AI generation
├── components/
│   ├── MovieCard.tsx               # Reusable movie card component
│   ├── PreferenceForm.tsx          # Multi-step preference form
│   ├── Hero.tsx                    # Landing page hero section
│   ├── Header.tsx                  # Site header
│   └── Footer.tsx                  # Site footer
├── lib/
│   ├── tmdb.ts                     # TMDB API client with caching
│   ├── ai.ts                       # Claude API integration
│   └── session.ts                  # localStorage session management
└── types/
    └── index.ts                    # TypeScript type definitions
```

## 🎯 How It Works

1. **Preference Collection**: Both people answer questions about their movie preferences
   - Favorite genres
   - Current mood
   - Genres to avoid (optional)
   - Maximum runtime (optional)

2. **AI Analysis**: Claude AI analyzes both profiles and:
   - Identifies common ground
   - Fetches relevant movie candidates from TMDB
   - Selects the top 6 matches with detailed explanations

3. **Results**: Display personalized recommendations with:
   - Movie posters and details
   - AI-generated explanations for why each movie works
   - Reasoning behind the overall matching strategy

## 🧪 Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## 🚢 Deployment

This project is optimized for Vercel deployment:

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add your environment variables in Vercel's project settings
4. Deploy!

## 🔑 API Rate Limits

- **TMDB**: Free tier allows 40 requests per 10 seconds
- **Anthropic**: Rate limits vary by plan (see your console)

The app includes caching and optimization to minimize API calls.

## 🎨 Customization

- **Colors**: Tailwind theme can be customized in `tailwind.config.ts`
- **Fonts**: Using Geist Sans and Geist Mono (configured in `app/layout.tsx`)
- **Moods**: Add more mood options in `components/PreferenceForm.tsx`
- **AI Prompt**: Customize the recommendation logic in `lib/ai.ts`

## 🐛 Troubleshooting

**Movies not loading?**
- Check your TMDB API key is correct in `.env.local`
- Ensure you're using `NEXT_PUBLIC_TMDB_API_KEY` for client-side access

**Recommendations failing?**
- Verify your Anthropic API key is set correctly
- Check the browser console for error messages
- Ensure you have API credits remaining

**TypeScript errors?**
- Run `npm install` to ensure all types are installed
- Check that you're using Node.js 18+

## 📝 License

MIT

## 🙏 Acknowledgments

- Movie data provided by [The Movie Database (TMDB)](https://www.themoviedb.org/)
- AI powered by [Anthropic Claude](https://www.anthropic.com/)
- Built with [Next.js](https://nextjs.org/)

---

Built with ❤️ for movie lovers everywhere

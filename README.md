# LocalSEO - AI-Powered Local SEO Analysis & Optimization Platform

LocalSEO is a comprehensive Next.js-based application that helps local businesses and agencies improve their local search visibility through AI-powered analysis and optimization tools. Built with Supabase for authentication and database, it provides a complete suite of local SEO tools in one platform.

## Features

🤖 **AI Search Visibility Checker**: Analyze your business visibility across AI assistants (ChatGPT, etc.) to understand how discoverable your business is in AI-powered local searches

📍 **NAP Consistency Checker**: Verify Name, Address, and Phone consistency across multiple sources (website, Google, Yelp, Facebook, etc.) to ensure accurate local listings

🔑 **Local Keyword Research**: Discover high-value location-based keywords, "near me" keywords, and long-tail variations that drive local customers to your business

🔍 **Google Business Profile Optimizer**: Generate optimized descriptions, posts, Q&A content, and category suggestions for your Google Business Profile

📋 **Citation Analyzer**: Analyze your online citations, identify missing opportunities, detect inconsistencies, and get prioritized recommendations for citation building

⭐ **Review Response Generator**: Automatically generate professional, personalized responses to customer reviews with appropriate tone (professional, friendly, apologetic, grateful)

📊 **Project Management**: Create and manage multiple local SEO projects, track analysis results, and store all your local SEO data in one place

🔐 **Multiple Auth Options**: 
- Quick Access (name + email - no password required)
- Google OAuth

🎨 **Modern UI**: Beautiful, responsive interface with dark mode, workflow flowchart visualization, and smooth animations

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database & Auth**: Supabase
- **AI**: OpenAI GPT-4o-mini
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI, Framer Motion
- **Deployment**: Vercel-ready

## Quick Start

### Prerequisites

- Node.js 20.11.1 or higher
- npm or pnpm
- Supabase account
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Localseo
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Set up Supabase**
   
   Quick setup:
   - Create a Supabase project
   - Run the migrations in `supabase/migrations/`
   - **IMPORTANT**: Disable email confirmation in Supabase Dashboard → Authentication → Email → "Confirm email" = OFF
   - Enable Google OAuth provider in Authentication → Providers

4. **Configure environment variables**
   
   Create `.env.local` in the project root:
   
   ```env
   # Supabase (REQUIRED)
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   
   # OpenAI (REQUIRED)
   OPENAI_API_KEY=sk-your-openai-api-key
   ```

5. **Run database migrations**
   
   Go to Supabase Dashboard → SQL Editor and run:
   - `supabase/migrations/20230530034630_init.sql`
   - `supabase/migrations/20250101000000_seobot_schema.sql`

6. **Start the development server**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000)

## Usage

### 1. Authentication

- Click "Try now" or "Start for Free" on the landing page
- Choose either:
  - **Quick Access**: Enter name and email for instant access
  - **Google OAuth**: Sign in with your Google account

### 2. Main Dashboard

After login, you'll be redirected to the app dashboard (`/app`) which displays:
- **Workflow Flowchart**: Visual representation of all available tools
- **Sidebar**: Navigation and user profile
- **Component View**: Detailed interface for each tool

### 3. Available Tools

#### AI Search Visibility Checker
- Enter business name, type, and city
- Get visibility score across AI assistants
- View detailed query results and recommendations

#### NAP Consistency Checker
- Add multiple NAP entries from different sources
- Get consistency score and discrepancy analysis
- Receive standardized NAP recommendations

#### Keyword Research
- Enter business type and location
- Discover primary keywords, "near me" keywords, and long-tail variations
- View difficulty, search intent, and usage recommendations

#### Google Business Profile Optimizer
- Enter business information (name, category, address, etc.)
- Generate optimized descriptions, posts, Q&A, and categories
- Copy-ready content for your GBP

#### Citation Analyzer
- Enter website URL and NAP data
- Get citation score and existing citation count
- View prioritized citation opportunities and issues

#### Review Response Generator
- Add customer reviews (rating, text, author, platform)
- Generate professional responses with appropriate tone
- Get key points addressed in each response

### 4. Project Management

All analysis results are automatically saved to your project, allowing you to:
- Track progress over time
- Review historical analysis results
- Manage multiple business locations

## Project Structure

```
Localseo/
├── app/
│   ├── (main)/              # Landing page and public routes
│   │   ├── page.tsx         # Landing page with hero, features, pricing
│   │   ├── account/         # User account page
│   │   ├── signin/          # Sign in page
│   │   ├── privacy-policy/  # Privacy policy page
│   │   └── tos/             # Terms of service page
│   ├── app/                 # Protected app route
│   │   ├── page.tsx         # Main app dashboard with workflow
│   │   ├── components/      # App-specific components
│   │   │   ├── Sidebar.tsx           # Navigation sidebar
│   │   │   ├── ComponentFlowchart.tsx # Workflow visualization
│   │   │   └── LockedComponentView.tsx # Locked feature view
│   │   └── config/          # Component configuration
│   └── api/                 # API routes
│       ├── local-seo/       # Local SEO API endpoints
│       │   ├── ai-visibility/    # AI visibility analysis
│       │   ├── nap-check/        # NAP consistency check
│       │   ├── keywords/          # Keyword research
│       │   ├── gbp-optimize/     # GBP optimization
│       │   ├── citations/        # Citation analysis
│       │   ├── reviews/          # Review response generation
│       │   ├── audit/            # Full local SEO audit
│       │   └── project/          # Project CRUD operations
│       ├── auth/            # Authentication endpoints
│       └── webhooks/        # Webhook handlers
├── components/              # Shared components
│   ├── local-seo/           # Local SEO tool components
│   │   ├── AISearchVisibility.tsx
│   │   ├── NAPChecker.tsx
│   │   ├── KeywordResearch.tsx
│   │   ├── GBPOptimizer.tsx
│   │   ├── CitationAnalyzer.tsx
│   │   └── ReviewManager.tsx
│   ├── AuthForms/           # Authentication components
│   │   ├── SeobotAuthModal.tsx  # Main auth modal
│   │   └── OauthSignIn.tsx      # OAuth component
│   ├── HeroSeobot.tsx       # Landing page hero section
│   ├── NavbarSeobot.tsx     # Navigation bar
│   ├── FooterSeobot.tsx     # Footer component
│   ├── PricingSection.tsx   # Pricing section
│   ├── FAQ.tsx              # FAQ section
│   └── ui/                  # UI primitives (buttons, cards, etc.)
├── utils/
│   ├── database/            # Database operations
│   │   ├── local-seo.ts     # Local SEO project operations
│   │   └── projects.ts      # General project operations
│   ├── openai/              # OpenAI client and prompts
│   │   └── local-seo.ts     # Local SEO-specific prompts
│   ├── supabase/            # Supabase utilities
│   └── auth-helpers/        # Auth helper functions
├── lib/
│   ├── api.ts               # API client
│   └── types/               # TypeScript types
│       └── local-seo.ts     # Local SEO type definitions
└── supabase/
    └── migrations/          # Database schema migrations
```

## API Routes

### POST /api/local-seo/ai-visibility
Checks AI search visibility for a business.

**Request:**
```json
{
  "businessName": "ABC Plumbing",
  "businessType": "plumber",
  "city": "Austin, TX",
  "projectId": "optional-uuid"
}
```

**Response:**
```json
{
  "result": {
    "visibilityScore": 75,
    "totalQueries": 10,
    "mentionedCount": 8,
    "queries": [...],
    "recommendations": [...]
  }
}
```

### POST /api/local-seo/nap-check
Analyzes NAP consistency across sources.

**Request:**
```json
{
  "napData": [
    {
      "source": "website",
      "name": "ABC Plumbing",
      "address": "123 Main St",
      "phone": "555-1234"
    }
  ],
  "projectId": "optional-uuid"
}
```

### POST /api/local-seo/keywords
Generates local keyword research.

**Request:**
```json
{
  "businessType": "plumber",
  "location": "Austin, TX",
  "projectId": "optional-uuid"
}
```

### POST /api/local-seo/gbp-optimize
Generates optimized Google Business Profile content.

**Request:**
```json
{
  "businessInfo": {
    "name": "ABC Plumbing",
    "category": "Plumber",
    "address": "123 Main St",
    "city": "Austin",
    "state": "TX",
    "phone": "555-1234"
  },
  "projectId": "optional-uuid"
}
```

### POST /api/local-seo/citations
Analyzes citations and provides recommendations.

**Request:**
```json
{
  "websiteUrl": "https://example.com",
  "napData": {
    "name": "ABC Plumbing",
    "address": "123 Main St",
    "phone": "555-1234"
  },
  "projectId": "optional-uuid"
}
```

### POST /api/local-seo/reviews
Generates review responses.

**Request:**
```json
{
  "reviews": [
    {
      "rating": 5,
      "text": "Great service!",
      "author": "John Doe",
      "platform": "Google"
    }
  ],
  "projectId": "optional-uuid"
}
```

### POST /api/local-seo/project
Creates a new local SEO project.

**Request:**
```json
{
  "business_name": "ABC Plumbing",
  "business_address": "123 Main St",
  "business_phone": "555-1234",
  "business_category": "Plumber",
  "location_city": "Austin",
  "location_state": "TX"
}
```

### GET /api/local-seo/project
Gets project(s). Query params: `?id=uuid` for single project, no params for all user projects.

### PUT /api/local-seo/project
Updates a project.

**Request:**
```json
{
  "id": "project-uuid",
  "business_name": "Updated Name",
  ...
}
```

## Database Schema

### users
Stores user profile information (name, email, etc.)

### local_seo_projects
Stores local SEO projects with business information and analysis results
- `id`: UUID primary key
- `user_id`: References auth.users
- `business_name`: Business name
- `business_address`: Business address
- `business_phone`: Business phone number
- `business_website`: Business website URL
- `business_category`: Business category/type
- `location_city`: City
- `location_state`: State
- `location_country`: Country (default: 'US')
- `nap_data`: JSONB (NAP data from different sources)
- `analysis_results`: JSONB (stored analysis results)
- `created_at`: Timestamp
- `updated_at`: Timestamp

### local_seo_analyses
Stores individual analysis results for projects
- `id`: UUID primary key
- `project_id`: References local_seo_projects
- `analysis_type`: Type of analysis ('nap_check', 'keyword_research', 'gbp_optimization', 'citations', 'reviews', 'audit')
- `input_data`: JSONB (input data for the analysis)
- `results`: JSONB (analysis results)
- `created_at`: Timestamp

### projects (Legacy)
Legacy table for website analysis and content plans (from original SEObot)

### articles (Legacy)
Legacy table for generated articles (from original SEObot)

## Configuration

### Auth Settings

Edit `utils/auth-helpers/settings.ts`:

```typescript
const allowOauth = true     // Enable Google OAuth
const allowEmail = false    // Disable magic link (not used)
const allowPassword = false // Disable password auth (not used)
```

### OpenAI Model

Edit `utils/openai/client.ts` to change the AI model:

```typescript
model: 'gpt-4o-mini' // or 'gpt-4', 'gpt-4-turbo', etc.
```

### Component Availability

Edit `app/app/config/components.ts` to enable/disable features:

```typescript
{
  id: 'competitor-analysis',
  available: false, // Set to true to enable
  ...
}
```

## Troubleshooting

### Email Verification Required

**Problem**: "Please check your email to confirm your account" message appears after Quick Access signup.

**Solution**: Disable email confirmation in Supabase Dashboard → Authentication → Email → "Confirm email" = OFF

### 401 Unauthorized Errors

**Problem**: Getting 401 errors when calling API endpoints.

**Solutions**:
1. Verify you're logged in (check `/app` doesn't redirect)
2. Check browser console for auth errors
3. Verify `.env.local` has correct Supabase credentials
4. Check terminal logs for detailed error messages
5. Try logging out and logging in again

### OpenAI API Errors

**Problem**: Analysis tools fail or return errors.

**Solutions**:
1. Check OpenAI API key in `.env.local`
2. Verify OpenAI account has credits
3. Check terminal for OpenAI API errors
4. Verify API rate limits haven't been exceeded

### Database Connection Issues

**Problem**: Cannot connect to Supabase or queries fail.

**Solutions**:
1. Verify Supabase project is active
2. Check environment variables are correct
3. Verify RLS (Row Level Security) policies are set correctly
4. Check Supabase dashboard for connection issues

## Deployment

### Deploy to Vercel

1. **Connect to Vercel**
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Add environment variables** in Vercel Dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`

3. **Update OAuth redirect URLs**
   
   In Supabase Dashboard → Authentication → URL Configuration:
   - Add: `https://yourdomain.com/auth/callback`
   
   In Google Cloud Console → OAuth:
   - Add: `https://yourdomain.com/auth/callback`

4. **Deploy**
   ```bash
   vercel --prod
   ```

## Development

### Code Structure

- **Server Components**: Used for pages that need server-side data fetching
- **Client Components**: Used for interactive UI (`'use client'` directive)
- **API Routes**: Server-side functions for backend logic
- **Database Functions**: CRUD operations in `utils/database/`
- **OpenAI Integration**: Prompts and AI logic in `utils/openai/`

### Adding New Features

1. Add component configuration in `app/app/config/components.ts`
2. Create component in `components/local-seo/`
3. Add API route in `app/api/local-seo/`
4. Add types in `lib/types/local-seo.ts`
5. Update database schema if needed

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions:
- Check the troubleshooting section above
- Review Supabase and OpenAI documentation
- Open an issue on GitHub

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [OpenAI](https://openai.com/)
- Database and Auth by [Supabase](https://supabase.com/)
- UI components from [Radix UI](https://www.radix-ui.com/)
- Animations by [Framer Motion](https://www.framer.com/motion/)

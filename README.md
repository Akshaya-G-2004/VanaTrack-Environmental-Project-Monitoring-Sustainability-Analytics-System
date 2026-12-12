# VanaTrack

**VanaTrack** is an environmental project management and monitoring platform for organizations working on sustainability initiatives. Built with React, Vite, Tailwind CSS, Recharts, Lucide React, and Supabase.

## Features

- **Dashboard Analytics**: Real-time KPIs (Total Projects, Active Projects, Overall Progress), Target vs. Achievement bar chart, Environmental Project Categories donut chart, Monthly Growth Trend line chart, and Recent Project Activity table.
- **Progress History & Time-Series Logs**: Track periodic project updates in Supabase (`progress_logs`), visualize month-by-month growth on the Dashboard and per-project progress vs. target on Project Details, and allow Admins to log or delete progress entries with automatic project sync.
- **Project Management**: Full CRUD for environmental projects across 5 categories (`Tree Plantation`, `Waste Management`, `Water Conservation`, `Renewable Energy`, `Biodiversity`), with search and category/status filtering.
- **Dynamic Business Logic**:
  - Progress is dynamically computed as `(achieved / target) * 100`.
  - Target quantity must be `> 0`, achieved quantity must be `>= 0` and `<= target`.
  - Projects are automatically marked `completed` when `achieved === target`.
  - Enforced on both the client and in PostgreSQL triggers/constraints.
- **Role-Based Access Control (RBAC) & RLS**:
  - **Admin**: Can view, create, update, and delete projects.
  - **Member**: Authenticated read-only access to dashboard and project details.
  - Enforced via Supabase PostgreSQL Row Level Security (RLS) policies.

## Project Structure

```text
VanaTrack/
├── supabase/
│   ├── schema.sql          # Tables, triggers, and RLS policies
│   ├── seed.sql            # Optional sample environmental projects
│   └── progress_logs.sql   # Progress history table, RLS, and sample monthly logs
├── src/
│   ├── components/
│   │   ├── Auth/           # ProtectedRoute (auth + admin guard)
│   │   ├── Dashboard/      # Recharts visualizations
│   │   ├── Layout/         # AppLayout, Sidebar, Topbar
│   │   ├── Projects/       # Reusable ProjectForm
│   │   └── UI/             # StatCard, ProgressBar, Badges, ConfirmModal, etc.
│   ├── context/            # AuthContext (Supabase session & profile role)
│   ├── lib/                # Supabase client initialization
│   ├── pages/              # Login, Dashboard, Projects, Add, Edit, Details
│   ├── services/           # Supabase CRUD operations
│   └── utils/              # Validation, progress calculation, formatters
├── .env.example
├── vercel.json             # SPA routing & security headers
└── package.json
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run the contents of `supabase/schema.sql`.
3. *(Optional)* Run `supabase/seed.sql` in the SQL Editor to populate sample environmental projects.
4. *(Optional)* Run `supabase/progress_logs.sql` in the SQL Editor to enable progress history tracking and populate sample monthly logs.
5. Copy `.env.example` to `.env.local` and fill in your project credentials (from **Project Settings → API**):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Security Note**: Never place your Supabase `service_role` key in `.env` or any frontend code.

### 3. Create Test Accounts & Assign Admin Role

No credentials are hardcoded in the frontend. Create test accounts in Supabase **Authentication → Users** (or via `/login`), then assign roles in `public.profiles`.

For the **Admin test account** (`admin@vanatrack.com`), run in the Supabase **SQL Editor** to ensure the profile exists with the `admin` role:

```sql
insert into public.profiles (id, email, full_name, role)
select id, email, 'VanaTrack Admin', 'admin'
from auth.users
where email = 'admin@vanatrack.com'
on conflict (id) do update
set role = 'admin';
```

You can also create a separate Member test account (e.g., `member@vanatrack.com`) with `role = 'member'` to verify read-only access.

### 4. Run Locally

```bash
npm run dev
```

Open `http://127.0.0.1:5173` in your browser.

### 5. Run Unit Tests & Production Build

```bash
node --test src/utils/projectUtils.test.mjs
npm run build
```

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [Vercel](https://vercel.com).
3. Set Framework Preset to **Vite**, Build Command to `npm run build`, and Output Directory to `dist`.
4. Add the environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel **Project Settings → Environment Variables**.
5. Deploy! `vercel.json` is already configured for React Router SPA rewrites and security headers.



## Future Enhancements
### AI & Chatbot Features
- **AI Sustainability Assistant (Chatbot)**: An in-app chatbot powered by an LLM (e.g., Gemini API) connected to Supabase so users can ask natural-language questions like *"Which projects are behind schedule?"*, *"How many trees were planted in Bengaluru?"*, or *"Summarize our progress this quarter."*
**Photo & Document Attachments**: Store field verification photos and compliance documents per project for every update in progress

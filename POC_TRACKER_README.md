# 🎯 Sentry POC Success Tracker

> **AI-powered proof-of-concept management** to streamline collaboration and increase conversion rates through structured POC workflows and intelligent Gong transcript analysis.

![Status: MVP Complete](https://img.shields.io/badge/Status-MVP%20Complete-success)
![Tech: Next.js](https://img.shields.io/badge/Tech-Next.js%2016-black)
![AI: Claude Sonnet 4.5](https://img.shields.io/badge/AI-Claude%20Sonnet%204.5-purple)
![DB: NeonDB](https://img.shields.io/badge/DB-NeonDB%20Postgres-green)

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment
```bash
# Copy example env file
cp .env.example .env.local

# Add your Google OAuth credentials (see GOOGLE_OAUTH_SETUP.md)
# The database URL is already in .env from NeonDB setup
```

### 3. Initialize Database
```bash
npm run db:push
```

### 4. Start Development Server
```bash
npm run dev
```

Navigate to: **[http://localhost:3000/poc-tracker](http://localhost:3000/poc-tracker)**

---

## 🎥 Demo Flow

### Sentry Team Member View
1. **Sign in** with Google (use @sentry.io email or manually set role)
2. **Create a POC** for a customer
3. **Add a Gong transcript** - Watch Claude AI extract success criteria and generate test cases
4. **Track progress** - See countdown timer, completion rates, health scores
5. **Collaborate** - Add internal notes and public comments

### Customer View
1. **Sign in** with Google
2. **View assigned POC** - Limited to your POC only
3. **Complete test cases** - Check off as you go
4. **Add comments** - Share feedback with Sentry team
5. **Track progress** - See how close you are to success

---

## ✨ Key Features

### 🤖 AI-Powered Gong Transcript Analysis
- Paste Gong call transcripts
- **Claude Sonnet 4.5** extracts:
  - ✅ Success criteria (prioritized)
  - ✅ Pain points
  - ✅ Technical requirements
  - ✅ Test cases (categorized)
  - ✅ Stakeholder priorities
- Auto-populates POC with insights

### ⏱️ Real-Time Countdown Timer
- Always visible at top of POC page
- Days : Hours : Minutes : Seconds
- Color-coded urgency (green → yellow → red)
- Creates accountability and urgency

### 📊 Progress Tracking
- **Completion Percentage**: Track test case completion
- **Health Score**: 0-100 score based on progress and engagement
- **Visual Indicators**: Traffic light system (On Track / Needs Attention / At Risk)

### ✅ Test Case Management
- Organized by category:
  - Setup & Configuration
  - Error Monitoring
  - Performance Tracking
  - Integrations
  - Alerting & Workflows
- Interactive checkboxes
- Expandable details
- Completion tracking

### 💬 Collaborative Comments
- Public comments (both parties see)
- Internal notes (Sentry team only)
- Threaded discussions
- User avatars and timestamps

### 📞 Check-in Call Tracking
- Auto-scheduled calls (Day 3, Day 10)
- Status: Upcoming / Today / Overdue / Completed
- Meeting notes and sentiment tracking
- Visual reminders

### 🔐 Role-Based Access
- **Sentry Team**: Full access to all POCs, internal notes, Gong transcripts
- **Customers**: Access only to their POC, public collaboration space

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Auth** | NextAuth.js + Google OAuth |
| **Database** | NeonDB (Serverless Postgres) |
| **ORM** | Drizzle ORM |
| **AI** | Anthropic Claude Sonnet 4.5 |
| **Styling** | Tailwind CSS |
| **UI Components** | Custom components with Sentry branding |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/              # NextAuth handlers
│   │   ├── pocs/              # POC CRUD
│   │   ├── gong-transcripts/  # AI analysis
│   │   ├── test-cases/        # Test case management
│   │   └── comments/          # Comments API
│   ├── auth/signin/           # Sign-in page
│   ├── poc-tracker/           # POC tracker app
│   │   ├── dashboard/         # Sentry team dashboard
│   │   ├── my-poc/            # Customer view
│   │   └── pocs/[id]/         # POC detail page
│   └── layout.tsx             # Root layout
├── components/
│   ├── poc-tracker/           # POC tracker components
│   └── providers/             # Context providers
├── db/
│   ├── schema.ts              # Database schema
│   └── index.ts               # DB connection
└── lib/
    ├── auth.ts                # Auth config
    └── auth-helpers.ts        # Auth utilities
```

---

## 🗄️ Database Schema

### Core Tables
- **users** - User accounts with roles (sentry_team | customer)
- **pocs** - POC instances with health scores and completion rates
- **success_criteria** - Success criteria per POC (must_have | nice_to_have)
- **test_cases** - Test cases organized by category
- **gong_transcripts** - Internal Gong call transcripts with AI analysis
- **check_in_calls** - Scheduled check-in meetings
- **comments** - Collaborative comments (public + internal)
- **action_items** - Action items from calls

### NextAuth Tables
- **accounts** - OAuth accounts
- **sessions** - User sessions
- **verification_tokens** - Email verification

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| **[GOOGLE_OAUTH_SETUP.md](./GOOGLE_OAUTH_SETUP.md)** | Step-by-step Google OAuth setup guide |
| **[SETUP_AND_TEST.md](./SETUP_AND_TEST.md)** | Comprehensive testing guide with sample data |
| **[COMPLETED_MVP.md](./COMPLETED_MVP.md)** | Full feature list and architecture details |
| **[MVP_PROGRESS.md](./MVP_PROGRESS.md)** | Development progress and task tracking |

---

## 🧪 Testing

### Sample Gong Transcript
Use this to test AI analysis:

```
John (Acme Corp): We're experiencing a lot of production errors that we
don't catch until customers report them. We need better visibility.

Sarah (Sentry): What's your tech stack?

John: React, Node.js with Express, PostgreSQL. We also have a Python
microservice. We deploy multiple times a day.

John: The most critical thing is to reduce our mean time to resolution
from hours to minutes. We need to know immediately if a deployment causes errors.

John: We have 50,000 active users, so we need to prioritize fixes by impact.
API timeouts, database errors, and JavaScript errors are our top concerns.

John: We use Slack heavily - error notifications there would be great.
```

**Expected AI Extraction:**
- Success Criteria: Reduce MTTR, deployment error tracking, prioritize by impact
- Technical Requirements: React, Node.js, PostgreSQL, Python, Slack
- Test Cases: Error monitoring setup, API timeout tracking, DB error alerts, etc.

---

## 🔐 Environment Variables

Required in `.env`:

```bash
# Database (already set from NeonDB setup)
DATABASE_URL=postgresql://...

# Google OAuth (get from Google Cloud Console)
GOOGLE_CLIENT_ID=your-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-secret

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32

# Anthropic Claude (provided by Claude Code environment)
# If running outside Claude Code, add your own:
# ANTHROPIC_API_KEY=your-key
```

---

## 🎯 Success Criteria

### MVP is successful if:
- ✅ Sentry team can create POCs
- ✅ AI analyzes Gong transcripts and generates insights
- ✅ Customers can view their POC with limited access
- ✅ Both parties can collaborate via comments
- ✅ Progress is tracked with countdown and completion rates
- ✅ Test cases are organized and trackable

---

## 🚢 Deployment

### Production Checklist
- [ ] Set up production database (claim NeonDB)
- [ ] Configure Google OAuth redirect URIs for production domain
- [ ] Set production environment variables
- [ ] Deploy to Vercel/Netlify
- [ ] Test authentication flow
- [ ] Verify role-based access
- [ ] Test AI transcript analysis

### Deployment Platforms
- **Recommended**: Vercel (optimized for Next.js)
- **Alternative**: Netlify, Railway, Fly.io

---

## 🔮 Future Enhancements (Phase 2)

- [ ] **Slack Integration** - Real-time notifications and reminders
- [ ] **Retrospective Generator** - Auto-generate PDF/PPTX reports
- [ ] **Advanced Health Scoring** - ML-based likelihood-to-convert
- [ ] **Email Notifications** - Automated reminders and alerts
- [ ] **Sentry MCP Integration** - Pull actual usage data from customer's Sentry
- [ ] **Real-Time Collaboration** - WebSockets for live updates
- [ ] **Sentiment Analysis** - AI analyzes comment tone
- [ ] **Template Library** - Pre-built POC templates
- [ ] **Calendar Integration** - Sync check-in calls with Google Calendar
- [ ] **CRM Integration** - Export to Salesforce/HubSpot

---

## 💡 How It Works

### POC Creation Flow
1. Sentry team member creates POC with customer email
2. System finds or creates customer user account
3. Auto-schedules 2 check-in calls (Day 3, Day 10)
4. POC is now accessible by both parties

### AI Analysis Flow
1. Sentry team pastes Gong transcript
2. Sent to Claude Sonnet 4.5 via Anthropic SDK
3. Claude extracts structured insights (JSON)
4. API creates success criteria and test cases
5. POC is instantly populated with actionable items

### Collaboration Flow
1. Both parties complete test cases
2. Comments facilitate async communication
3. Internal notes allow Sentry strategy discussions
4. Progress automatically tracked
5. Countdown creates urgency

---

## 🐛 Troubleshooting

### "Unauthorized" errors
**Solution**: Check user role in database. Sentry team members need `role = 'sentry_team'`

### AI analysis fails
**Solution**: Verify transcript is plain text. Check server logs for Claude API errors.

### Can't sign in
**Solution**: Verify Google OAuth credentials in `.env`. Check redirect URI matches exactly.

### Database errors
**Solution**: Run `npm run db:push` to sync schema. Check `DATABASE_URL` is correct.

---

## 📊 Database Management

### View Data in Drizzle Studio
```bash
npm run db:studio
```

Opens GUI at `https://local.drizzle.studio`

### Manually Set User Role
1. Open Drizzle Studio
2. Find user in `users` table
3. Change `role` to `sentry_team`
4. Refresh app

---

## 🎨 Design Philosophy

### Sentry Brand Colors
- **Primary**: `#7553ff` (Blurple)
- **Background**: `#0f0c14` (Deep Purple)
- **Cards**: `#1a1625` (Elevated)
- **Borders**: `#362F47` (Subtle)

### Design Principles
- **Dark Mode First** - Matches Sentry's aesthetic
- **Typography**: JetBrains Mono (monospace consistency)
- **Responsive**: Mobile-friendly layouts
- **Accessibility**: Color contrast, clear hierarchy

---

## 🤝 Contributing

This is a hackathon MVP. For production use:
1. Add comprehensive tests (Jest, Playwright)
2. Implement error boundaries
3. Add loading states
4. Optimize database queries
5. Add rate limiting
6. Implement audit logging

---

## 📄 License

Internal Sentry tool - proprietary.

---

## 🙏 Acknowledgments

Built with ❤️ for **Sentry** to streamline POC management and increase customer success.

**Technologies:**
- Next.js, React, TypeScript
- NextAuth.js, Drizzle ORM, NeonDB
- Anthropic Claude API
- Tailwind CSS

---

## 📞 Support

For questions or issues:
1. Check `SETUP_AND_TEST.md` for troubleshooting
2. Review `GOOGLE_OAUTH_SETUP.md` for auth issues
3. Open an issue in the repository

---

**Ready to transform how Sentry runs POCs? Let's go! 🚀**

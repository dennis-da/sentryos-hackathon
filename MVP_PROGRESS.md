# Sentry POC Success Tracker - MVP Progress

## ✅ Completed

### 1. Database Setup
- ✅ NeonDB serverless PostgreSQL provisioned
- ✅ Drizzle ORM configured
- ✅ Comprehensive schema created with 8 tables:
  - `users` - User accounts (Sentry team + customers)
  - `accounts`, `sessions`, `verification_tokens` - NextAuth tables
  - `pocs` - POC instances with health scores
  - `success_criteria` - Success criteria per POC
  - `test_cases` - Test cases with completion tracking
  - `gong_transcripts` - Internal Gong call transcripts
  - `check_in_calls` - Scheduled check-in meetings
  - `comments` - Collaborative comments
  - `action_items` - Action items from calls

### 2. Authentication
- ✅ NextAuth with Google OAuth configured
- ✅ Role-based access (sentry_team vs customer)
- ✅ Session management with database strategy
- ✅ Sign-in page with Sentry branding
- ✅ Auth helper functions

### 3. Core Pages & Components
- ✅ Sentry Team Dashboard
  - Lists all POCs with health indicators
  - Stats cards (Total, Active, At Risk, Avg Health)
  - Filtering by status
- ✅ POC Card component
  - Shows progress, health score, timeline
  - Color-coded status badges (On Track/At Risk/Completed)
- ✅ Create POC Button with modal form
  - POC name, customer email, date range
  - Auto-creates customer user if needed
  - Auto-schedules check-in calls (Day 3, Day 10)
- ✅ API route for POC creation/listing

### 4. Styling
- ✅ Sentry color scheme (purple #7553ff, dark backgrounds)
- ✅ Responsive layout
- ✅ Consistent UI with existing desktop emulator

## 🚧 Next Steps for MVP

### Priority 1: POC Detail Page
Create `/poc-tracker/pocs/[id]` with:
- [ ] Countdown timer (days:hours:minutes remaining)
- [ ] Progress tracker (overall completion %)
- [ ] Test case list with checkboxes
- [ ] Success criteria display
- [ ] Comment system
- [ ] Different views for Sentry team vs customer

### Priority 2: Gong Transcript Analysis
- [ ] Gong transcript input form (Sentry team only)
- [ ] API route to analyze transcripts with Claude
- [ ] Extract success criteria, pain points, requirements
- [ ] Auto-populate success criteria from analysis

### Priority 3: Test Case Management
- [ ] Add/edit test cases
- [ ] Mark test cases complete
- [ ] Add findings/notes to test cases
- [ ] Category organization
- [ ] Auto-generate test cases from success criteria (Claude)

### Priority 4: Customer View
- [ ] Customer dashboard (`/poc-tracker/my-poc`)
- [ ] Limited view (no internal notes/transcripts)
- [ ] Shared progress tracking
- [ ] Comment on test cases

### Priority 5: Check-in Call Management
- [ ] View scheduled check-ins
- [ ] Mark calls as complete
- [ ] Add meeting notes and sentiment
- [ ] Create action items from calls

## 📦 Dependencies Installed

```json
{
  "dependencies": {
    "drizzle-orm": "^0.45.1",
    "pg": "^8.18.0",
    "next-auth": "^4.24.13",
    "@auth/drizzle-adapter": "^1.11.1",
    "ai": "latest",
    "@anthropic-ai/sdk": "latest"
  },
  "devDependencies": {
    "drizzle-kit": "^0.31.9",
    "@types/pg": "^8.16.0"
  }
}
```

## 🔑 Environment Variables Needed

Add to `.env`:
```
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
NEXTAUTH_URL=http://localhost:3000
```

## 🎯 MVP Scope Reminder

**What we're building:**
- POC setup with success criteria
- Test case management
- Progress tracking
- Gong transcript analysis (Claude AI)
- Collaborative comments
- Check-in call tracking
- Role-based views (Sentry team vs customer)

**What we're skipping for MVP:**
- Slack notifications (planned for Phase 2)
- Retrospective generator (Phase 2)
- Export to PDF/PPTX (Phase 2)
- Email notifications (Phase 2)
- Sentry MCP integration (Phase 2)

## 🚀 To Run Locally

1. Set up Google OAuth credentials
2. Add environment variables to `.env`
3. Run `npm run db:push` to sync schema
4. Run `npm run dev`
5. Navigate to `/poc-tracker`

## 📝 Notes

- Database expires in 72 hours unless claimed (see .env for claim URL)
- Using Sentry purple (#7553ff) throughout UI
- Dark theme consistent with SentryOS
- JetBrains Mono font for monospace feel

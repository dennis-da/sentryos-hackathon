# Sentry POC Success Tracker - Setup & Testing Guide

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

Your NeonDB database is already provisioned! The connection string is in `.env`.

⚠️ **Important**: Your database expires in 72 hours unless claimed. Claim it using the URL in `.env`:
```
PUBLIC_INSTAGRES_CLAIM_URL=https://neon.new/database/...
```

Push the schema to your database:

```bash
npm run db:push
```

### 3. Set Up Google OAuth

Follow the detailed guide in [`GOOGLE_OAUTH_SETUP.md`](./GOOGLE_OAUTH_SETUP.md) to:

1. Create a Google Cloud project
2. Configure OAuth consent screen
3. Get your Client ID and Client Secret
4. Add them to `.env`:

```bash
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NEXTAUTH_URL=http://localhost:3000
```

### 4. Start Development Server

```bash
npm run dev
```

Navigate to: **http://localhost:3000/poc-tracker**

---

## 🧪 Testing the Application

### Test Flow 1: Sentry Team Member

1. **Sign In**
   - Go to `/poc-tracker`
   - Sign in with a Google account that has `@sentry.io` email (or manually set role to `sentry_team` in database)

2. **Create a POC**
   - Click **+ New POC**
   - Fill in:
     - POC Name: "Acme Corp - Error Monitoring POC"
     - Customer Email: "john@acmecorp.com"
     - Start Date: Today
     - End Date: 14 days from now
   - Click **Create POC**

3. **Add Gong Transcript** (This will use Claude AI!)
   - Click **+ Add Transcript**
   - Choose **Call Type**: Discovery Call
   - Paste a sample transcript (see sample below)
   - Click **Analyze with Claude**
   - Watch as AI extracts success criteria and generates test cases!

4. **Collaborate**
   - Mark test cases as complete
   - Add comments (both public and internal)
   - View progress dashboard

### Test Flow 2: Customer User

1. **Sign In**
   - Use a different Google account (not @sentry.io)
   - Will be assigned "customer" role

2. **View POC**
   - Redirected to `/poc-tracker/my-poc`
   - See your assigned POC (if created by Sentry team)

3. **Customer View**
   - See countdown timer
   - View progress
   - Complete test cases
   - Add comments (no access to internal notes or Gong transcripts)

---

## 📝 Sample Gong Transcript

Use this sample transcript to test the AI analysis feature:

```
John (Acme Corp): We're experiencing a lot of production errors that we don't catch until customers report them. It's impacting our reputation.

Sarah (Sentry): Tell me more about your current error tracking setup.

John: We have basic logging to CloudWatch, but it's hard to track down root causes. We need better visibility into what's actually breaking and why.

Sarah: What's your tech stack?

John: We're using React for the frontend, Node.js with Express on the backend, and PostgreSQL for our database. We also have a Python microservice for data processing.

John: The most critical thing for us is to reduce our mean time to resolution. Right now it takes us hours, sometimes days, to track down and fix issues. We need to get that down to minutes.

Sarah: That's a great success criterion. What about your deployment process?

John: We deploy multiple times a day. We need to know immediately if a deployment causes errors, and which deployment it was.

John: Also, we have about 50,000 active users, so we need to understand which errors are affecting the most people so we can prioritize our fixes.

Sarah: Are there specific types of errors you're most concerned about?

John: API timeouts, database connection errors, and JavaScript errors in the browser. Those are our top three pain points.

John: Oh, and we use Slack heavily. It would be great if we could get error notifications there.

Sarah: Perfect. Let me summarize what I'm hearing as success criteria...
```

**What Claude AI will extract:**
- ✅ Success Criteria: "Reduce MTTR from hours/days to minutes", "Identify error-prone deployments", "Prioritize by user impact"
- ✅ Pain Points: Production errors, hard to track root causes, limited visibility
- ✅ Technical Requirements: React, Node.js/Express, PostgreSQL, Python, Slack
- ✅ Test Cases: Setup error monitoring, track API timeouts, database errors, JavaScript errors, Slack integration, deployment tracking

---

## 🎯 Feature Checklist

Test each feature to ensure it works:

### Authentication
- [ ] Sign in with Google
- [ ] Session persists after refresh
- [ ] Role-based redirect (Sentry team → dashboard, Customer → my-poc)
- [ ] Sign out

### Sentry Team Dashboard
- [ ] View all POCs
- [ ] See stats (Total, Active, At Risk, Avg Health)
- [ ] Filter by status
- [ ] Create new POC
- [ ] Auto-creates customer user if doesn't exist
- [ ] Auto-schedules 2 check-in calls

### POC Detail Page
- [ ] Countdown timer updates in real-time
- [ ] Progress overview shows completion %
- [ ] Health score displayed
- [ ] Success criteria listed by priority
- [ ] Test cases organized by category
- [ ] Check test case to mark complete
- [ ] Add comments (public and internal)
- [ ] View check-in call schedule

### Gong Transcript Analysis (⭐ Key Feature)
- [ ] Add transcript form (Sentry team only)
- [ ] Claude AI analyzes transcript
- [ ] Extracts success criteria
- [ ] Generates test cases
- [ ] Saves metadata
- [ ] Auto-populates POC

### Customer View
- [ ] Cannot see internal notes
- [ ] Cannot see Gong transcripts
- [ ] Can view test cases
- [ ] Can mark test cases complete
- [ ] Can add public comments
- [ ] Sees same countdown timer

---

## 🗄️ Database Management

### View Database in Drizzle Studio

```bash
npm run db:studio
```

This opens a GUI at `https://local.drizzle.studio` to browse your data.

### Manually Set User Role

If you need to test as a Sentry team member but don't have a @sentry.io email:

1. Sign in with any Google account
2. Open Drizzle Studio: `npm run db:studio`
3. Find your user in the `users` table
4. Change `role` from `customer` to `sentry_team`
5. Refresh the app

### Reset Database

To start fresh:

```bash
npm run db:push
```

This will prompt you to confirm before resetting.

---

## 🐛 Troubleshooting

### "Unauthorized" when analyzing transcripts

**Cause**: Not signed in as Sentry team member

**Solution**: Ensure your user role is `sentry_team` in the database

### "Failed to analyze transcript with AI"

**Cause**: Missing or invalid `ANTHROPIC_API_KEY`

**Solution**: The API key is automatically provided by the Claude Code environment. If testing outside of Claude Code, you'll need to provide your own Anthropic API key.

### Test cases not showing after AI analysis

**Cause**: AI response may not have parsed correctly

**Solution**: Check server logs for errors. Try a different transcript or simplify the content.

### Countdown timer not updating

**Cause**: JavaScript disabled or React hydration issue

**Solution**: Refresh the page. Ensure JavaScript is enabled.

### POC health score is 0

**Cause**: Health score calculation not yet implemented (Phase 2 feature)

**Solution**: This is expected for MVP. Health score will be calculated based on completion rate, engagement, and timeline in the next phase.

---

## 📊 Testing Claude AI Integration

The most important feature to test is the **Gong Transcript Analysis**. This showcases:

1. **AI-Powered Success Criteria Extraction**
   - Claude reads the transcript
   - Identifies explicit and implicit goals
   - Categorizes by priority (must-have vs nice-to-have)

2. **Automatic Test Case Generation**
   - Creates actionable test cases
   - Organizes by category
   - Maps to success criteria

3. **Pain Point Identification**
   - Extracts customer challenges
   - Surfaces technical requirements
   - Identifies stakeholders and their priorities

### Try These Variations:

**Short Discovery Call** (3-4 sentences)
- Should still extract 2-3 success criteria
- Generate 3-5 test cases

**Technical Deep Dive** (multiple technical requirements)
- Should capture all integrations
- Create setup and configuration test cases

**Stakeholder Meeting** (multiple people, varied concerns)
- Should identify different stakeholder priorities
- Balance must-have vs nice-to-have criteria

---

## 🚢 Next Steps

Once you've tested the MVP:

1. **Phase 2 Features to Add:**
   - Slack notifications (using Slack MCP)
   - Retrospective generator
   - Export to PDF/PPTX
   - Advanced health scoring algorithm
   - Real-time collaboration (WebSockets)

2. **Production Deployment:**
   - Set up Vercel/Netlify deployment
   - Configure production environment variables
   - Update Google OAuth redirect URIs
   - Claim and upgrade NeonDB database

3. **Enhancements:**
   - Add more test case categories
   - Sentiment analysis on comments
   - Automated email reminders
   - Sentry MCP integration for usage data

---

## 🎉 Success Criteria for MVP

Your MVP is successful if you can:

- ✅ Create a POC as a Sentry team member
- ✅ Add a Gong transcript and see AI-generated insights
- ✅ View the POC as a customer with limited access
- ✅ Collaborate through comments
- ✅ Track progress with test cases
- ✅ See countdown timer and progress overview

---

## 📚 Additional Resources

- [NextAuth.js Docs](https://next-auth.js.org/)
- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [Anthropic Claude API](https://docs.anthropic.com/)
- [NeonDB Docs](https://neon.tech/docs)

Need help? Check `MVP_PROGRESS.md` for the full feature list and architecture.

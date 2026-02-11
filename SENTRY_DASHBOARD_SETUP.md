# 📊 Sentry Dashboard Setup Guide

## ✅ Current Status

**Organization:** binary-blend
**Project:** javascript-nextjs
**Region:** US (https://us.sentry.io)
**Status:** ✅ Sentry is working! NextAuth events are being captured.

---

## 🚀 Quick Setup (2 Steps)

### Step 1: Test the Instrumentation

Before creating the dashboard, let's generate some data:

1. **Start your app** (if not running):
   ```bash
   npm run dev
   ```

2. **Create a POC**:
   - Go to http://localhost:3000
   - Sign in (use dev login)
   - Click "+ New POC"
   - Fill in the form and create

3. **Add Gong Transcript**:
   - Open the POC you just created
   - Click "+ Add Transcript" in Gong Transcripts section
   - Paste sample transcript (from SETUP_AND_TEST.md)
   - Click "Analyze with Claude"

4. **Complete Test Cases**:
   - Check off a few test cases
   - Watch the progress bar update

5. **Wait 1-2 minutes** for data to sync to Sentry

---

### Step 2: Create the Dashboard

**Option A: Manual Creation (Recommended)**

1. Go to: https://binary-blend.sentry.io/dashboards/

2. Click **"Create Dashboard"**

3. Name it: **"POC Success Tracker - Performance Dashboard"**

4. Add widgets one by one (see widget configurations below)

**Option B: Import JSON (If Supported)**

1. Go to: https://binary-blend.sentry.io/dashboards/

2. Look for "Import Dashboard" or "Create from JSON"

3. Upload `SENTRY_DASHBOARD_CONFIG.json`

---

## 📊 Dashboard Widgets to Add

### Section 1: AI Performance (Claude API)

#### Widget 1: Claude API Response Time
- **Type:** Line Chart
- **Query:**
  ```
  span.op:ai.claude.messages.create
  ```
- **Fields:**
  - p50(span.duration)
  - p95(span.duration)
  - p99(span.duration)
- **Group by:** timestamp
- **Time range:** 7 days

#### Widget 2: Daily Claude API Cost
- **Type:** Line Chart
- **Query:**
  ```
  span.op:ai.claude.messages.create
  ```
- **Fields:**
  - sum(cost_usd)
- **Group by:** timestamp
- **Display:** Show total cost per day

#### Widget 3: Token Usage
- **Type:** Line Chart
- **Query:**
  ```
  span.op:ai.claude.messages.create
  ```
- **Fields:**
  - sum(total_tokens)
  - sum(input_tokens)
  - sum(output_tokens)
- **Group by:** timestamp

#### Widget 4: Cost Today
- **Type:** Big Number
- **Query:**
  ```
  span.op:ai.claude.messages.create
  ```
- **Fields:**
  - sum(cost_usd)
- **Time range:** 24 hours
- **Format:** Currency ($)

#### Widget 5: Tokens Today
- **Type:** Big Number
- **Query:**
  ```
  span.op:ai.claude.messages.create
  ```
- **Fields:**
  - sum(total_tokens)
- **Time range:** 24 hours

---

### Section 2: AI Quality Metrics

#### Widget 6: Success Criteria Generated
- **Type:** Line Chart
- **Query:**
  ```
  span.op:ai.analyze
  ```
- **Fields:**
  - avg(success_criteria_count)
- **Group by:** timestamp

#### Widget 7: Test Cases Generated
- **Type:** Line Chart
- **Query:**
  ```
  span.op:ai.analyze
  ```
- **Fields:**
  - avg(test_cases_generated)
- **Group by:** timestamp

---

### Section 3: POC Business Metrics

#### Widget 8: POC Creation Rate
- **Type:** Line Chart
- **Query:**
  ```
  span.op:poc.create span.status:ok
  ```
- **Fields:**
  - count()
- **Group by:** timestamp

#### Widget 9: POCs Created This Week
- **Type:** Big Number
- **Query:**
  ```
  span.op:poc.create
  ```
- **Fields:**
  - count()
- **Time range:** 7 days

#### Widget 10: New vs Returning Customers
- **Type:** Bar Chart
- **Query:**
  ```
  span.op:poc.create
  ```
- **Fields:**
  - count()
- **Group by:** customer_is_new

#### Widget 11: Average POC Duration
- **Type:** Big Number
- **Query:**
  ```
  span.op:poc.create
  ```
- **Fields:**
  - avg(poc_duration_days)
- **Display:** X days

---

### Section 4: Engagement Metrics

#### Widget 12: Test Case Completion Rate
- **Type:** Line Chart
- **Query:**
  ```
  span.op:testcase.toggle
  ```
- **Fields:**
  - count()
- **Group by:** is_completing, timestamp
- **Split by:** is_completing (true/false)

#### Widget 13: Test Cases by Category
- **Type:** Bar Chart
- **Query:**
  ```
  span.op:testcase.toggle is_completing:true
  ```
- **Fields:**
  - count()
- **Group by:** test_case_category
- **Sort:** Descending

#### Widget 14: POC Completion Progress
- **Type:** Line Chart
- **Query:**
  ```
  span.op:db.poc.recalculate
  ```
- **Fields:**
  - avg(poc_completion_percentage)
- **Group by:** timestamp

---

### Section 5: Performance & Errors

#### Widget 15: API Response Times
- **Type:** Line Chart
- **Query:**
  ```
  span.op:poc.create OR span.op:ai.analyze OR span.op:testcase.toggle
  ```
- **Fields:**
  - p95(span.duration)
- **Group by:** span.op, timestamp

#### Widget 16: Error Rate by Operation
- **Type:** Bar Chart
- **Query:**
  ```
  span.status:error
  ```
- **Fields:**
  - count()
- **Group by:** span.op
- **Sort:** Descending

---

## 🔍 Verification Queries

Run these in Sentry's "Discover" to verify data is flowing:

### Check POC Creation Events
```
span.op:poc.create
```
**Expected:** List of POC creation events with attributes:
- poc_name
- customer_email
- poc_duration_days
- customer_is_new

### Check Claude API Calls
```
span.op:ai.claude.messages.create
```
**Expected:** List of Claude API calls with:
- duration_ms
- input_tokens
- output_tokens
- cost_usd

### Check Test Case Completions
```
span.op:testcase.toggle
```
**Expected:** List of test case toggles with:
- test_case_id
- is_completing
- poc_completion_percentage

### Check Analysis Quality
```
span.op:ai.analyze
```
**Expected:** Analysis events with:
- success_criteria_count
- test_cases_generated
- pain_points_identified

---

## 📈 Example Dashboard Layout

```
┌─────────────────────────────────────────────────────────────┐
│  POC Success Tracker - Performance Dashboard                │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  🤖 AI PERFORMANCE                                           │
│  ┌─────────────────┐ ┌─────────────────┐ ┌────────────────┐│
│  │ Response Time   │ │ Daily Cost      │ │ Token Usage    ││
│  │ (Line Chart)    │ │ (Line Chart)    │ │ (Line Chart)   ││
│  └─────────────────┘ └─────────────────┘ └────────────────┘│
│  ┌──────┐ ┌──────┐                                          │
│  │ Cost │ │Tokens│                                          │
│  │Today │ │Today │                                          │
│  └──────┘ └──────┘                                          │
│                                                               │
│  📊 AI QUALITY                                               │
│  ┌─────────────────┐ ┌─────────────────┐                   │
│  │ Success Criteria│ │ Test Cases Gen  │                   │
│  │ (Line Chart)    │ │ (Line Chart)    │                   │
│  └─────────────────┘ └─────────────────┘                   │
│                                                               │
│  🚀 POC METRICS                                              │
│  ┌─────────────────┐ ┌─────────────────┐ ┌────────────────┐│
│  │ Creation Rate   │ │ New vs Returning│ │ Avg Duration   ││
│  │ (Line Chart)    │ │ (Bar Chart)     │ │ (Big Number)   ││
│  └─────────────────┘ └─────────────────┘ └────────────────┘│
│                                                               │
│  ✅ ENGAGEMENT                                               │
│  ┌─────────────────┐ ┌─────────────────┐ ┌────────────────┐│
│  │ Completion Rate │ │ By Category     │ │ POC Progress   ││
│  │ (Line Chart)    │ │ (Bar Chart)     │ │ (Line Chart)   ││
│  └─────────────────┘ └─────────────────┘ └────────────────┘│
│                                                               │
│  ⚡ PERFORMANCE & ERRORS                                     │
│  ┌─────────────────┐ ┌─────────────────┐                   │
│  │ API Response    │ │ Error Rate      │                   │
│  │ (Line Chart)    │ │ (Bar Chart)     │                   │
│  └─────────────────┘ └─────────────────┘                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Direct Links

### Create Dashboard
https://binary-blend.sentry.io/dashboards/?project=4510868999634944

### View Traces
https://binary-blend.sentry.io/performance/traces/?project=4510868999634944

### Discover (Query Builder)
https://binary-blend.sentry.io/discover/queries/?project=4510868999634944

### View Recent Events
https://binary-blend.sentry.io/explore/traces/?project=4510868999634944&statsPeriod=24h

---

## ✅ Testing Checklist

After setting up the dashboard, verify:

- [ ] POC creation events show in dashboard
- [ ] Claude API cost is being tracked
- [ ] Token usage is visible
- [ ] Test case completion rate is updating
- [ ] Analysis quality metrics are populated
- [ ] Error tracking is working
- [ ] All big number widgets show values
- [ ] All charts show trend lines

---

## 🔧 Troubleshooting

### No data showing up?

1. **Check if app is running:**
   ```bash
   npm run dev
   ```

2. **Check browser console** for Sentry errors

3. **Verify Sentry DSN** is configured in `.env`

4. **Check Sentry project settings:**
   - Go to Project Settings → SDK Setup
   - Verify DSN is correct

5. **Check if data is in Sentry:**
   - Go to https://binary-blend.sentry.io/explore/traces/
   - Search for any events

### Widgets showing "No data"?

- **Wait 2-3 minutes** for data to sync
- **Check query syntax** in widget configuration
- **Verify time range** (try "Last 24 hours" or "Last 7 days")
- **Use Discover** to test queries first

### Want to see sample data?

Run through the full POC flow:
1. Create 3 POCs
2. Analyze 2-3 Gong transcripts
3. Complete 10-15 test cases
4. Wait 2-3 minutes
5. Refresh dashboard

---

## 🎉 You're All Set!

Once data starts flowing, you'll be able to:

- **Track AI costs** and optimize spending
- **Monitor performance** of all operations
- **Measure POC success** rates
- **Identify bottlenecks** in the flow
- **Set up alerts** for anomalies
- **Prove ROI** with data

**Next:** Share this dashboard with your team! 📊

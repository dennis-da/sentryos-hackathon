# ✅ Sentry Instrumentation - IMPLEMENTED

## 🎯 What Was Instrumented

### 1. ✅ Gong Transcript Analysis (Claude AI)
**File:** `src/app/api/gong-transcripts/analyze/route.ts`

**Main Span:** `Gong Transcript Analysis` (op: `ai.analyze`)

**Child Spans:**
- `Claude API Call` (op: `ai.claude.messages.create`) - Tracks AI performance
- `Save Analysis to Database` (op: `db.transaction`) - Tracks database operations

**Tracked Attributes:**
- `poc_id` - POC being analyzed
- `transcript_length` - Length of transcript
- `call_type` - Type of call (Discovery, Technical Deep Dive, etc.)
- `user_role` - Who initiated the analysis
- `mock_data_used` - Whether using mock data (dev mode)

**Claude API Metrics:**
- `model` - Model used (claude-sonnet-4-5-20250929)
- `input_tokens` - Tokens sent to Claude
- `output_tokens` - Tokens received from Claude
- `total_tokens` - Total tokens used
- `duration_ms` - Time taken for API call
- `cost_usd` - Calculated cost ($3/MTok input, $15/MTok output)
- `cost_per_1k_tokens` - Cost efficiency metric

**Analysis Quality Metrics:**
- `success_criteria_count` - # of criteria extracted
- `test_cases_generated` - # of test cases created
- `pain_points_identified` - # of pain points found
- `technical_requirements_count` - # of tech requirements
- `stakeholders_identified` - # of stakeholders mentioned
- `has_timeline` - Whether timeline was extracted

**Custom Sentry Metrics:**
- `claude.api.duration` (distribution) - Response time tracking
- `claude.api.tokens` (distribution) - Token usage tracking
- `claude.api.cost` (distribution) - Cost tracking
- `analysis.quality.success_criteria` (gauge) - Quality metric
- `analysis.quality.test_cases` (gauge) - Quality metric

---

### 2. ✅ POC Creation Flow
**File:** `src/app/api/pocs/route.ts`

**Main Span:** `POC Creation Flow` (op: `poc.create`)

**Child Spans:**
- `Find or Create Customer` (op: `db.user.findOrCreate`) - Customer lookup/creation
- `Create POC Record` (op: `db.poc.create`) - POC creation
- `Schedule Check-in Calls` (op: `db.checkInCalls.create`) - Call scheduling

**Tracked Attributes:**
- `poc_name` - Name of POC
- `customer_email` - Customer email
- `poc_duration_days` - Duration in days
- `created_by_user_id` - Sentry team member who created it
- `created_by_role` - Role of creator
- `poc_id` - Created POC ID
- `customer_id` - Customer user ID
- `customer_is_new` - Whether customer account was just created
- `check_in_calls_scheduled` - Number of calls scheduled

**Custom Sentry Metrics:**
- `poc.created` (increment) - Counter for POCs created
- `poc.duration` (distribution) - POC duration tracking

**Breadcrumbs:**
- Successfully created POC with full details

---

### 3. ✅ Test Case Completion
**File:** `src/app/api/test-cases/[id]/complete/route.ts`

**Main Span:** `Toggle Test Case Completion` (op: `testcase.toggle`)

**Child Spans:**
- `Update Test Case` (op: `db.testcase.update`) - Test case update
- `Recalculate POC Progress` (op: `db.poc.recalculate`) - Progress recalculation

**Tracked Attributes:**
- `test_case_id` - Test case ID
- `is_completing` - Whether completing or uncompleting
- `user_role` - User role (sentry_team or customer)
- `user_id` - User who toggled
- `test_case_title` - Title of test case
- `test_case_category` - Category (setup, error_monitoring, etc.)
- `test_case_priority` - Priority (must_have or nice_to_have)
- `poc_id` - Associated POC ID
- `poc_completion_percentage` - New completion %
- `completion_delta` - Change in completion %
- `total_test_cases` - Total test cases
- `completed_test_cases` - Completed test cases
- `must_have_total` - Total must-have test cases
- `must_have_completed` - Completed must-have test cases

**Custom Sentry Metrics:**
- `poc.completion_percentage` (gauge) - Real-time completion tracking
- `testcase.completed` (increment) - Counter for completions
- `testcase.uncompleted` (increment) - Counter for un-completions

**Breadcrumbs:**
- Test case completion/uncompletion with details

---

## 📊 Dashboards You Can Build

### 1. **AI Performance Dashboard**

**Query Examples:**

```
# Average Claude API response time
span.op:ai.claude.messages.create
| avg(duration_ms) by call_type

# Token usage trends
span.op:ai.claude.messages.create
| sum(total_tokens), avg(cost_usd) by day

# Analysis quality by call type
span.op:ai.analyze
| avg(success_criteria_count), avg(test_cases_generated) by call_type

# Cost tracking
span.op:ai.claude.messages.create
| sum(cost_usd) by day
```

**Widgets:**
- Line chart: Claude API response time (p50, p95, p99)
- Bar chart: Token usage by call type
- Number: Total cost today/this week
- Bar chart: Analysis quality (avg criteria/test cases generated)

---

### 2. **POC Success Dashboard**

**Query Examples:**

```
# POC creation rate
span.op:poc.create
| count() by day

# Average POC duration
span.op:poc.create
| avg(poc_duration_days)

# New vs existing customers
span.op:poc.create
| count() by customer_is_new

# Check-in calls scheduled
span.op:db.checkInCalls.create
| sum(calls_scheduled)
```

**Widgets:**
- Line chart: POC creation rate over time
- Number: Active POCs count
- Pie chart: New vs returning customers
- Bar chart: POC duration distribution

---

### 3. **Engagement Dashboard**

**Query Examples:**

```
# Test case completion rate
span.op:testcase.toggle
| count() by is_completing

# Completion by category
testcase.completed
| count() by category

# POC progress distribution
span.op:db.poc.recalculate
| histogram(poc_completion_percentage, 10)

# Average time to first completion
span.op:testcase.toggle is_completing:true
| min(timestamp) by poc_id
```

**Widgets:**
- Line chart: Daily test case completions
- Bar chart: Completions by category
- Histogram: POC completion % distribution
- Number: Average completion rate

---

## 🚨 Recommended Alerts

### Critical (P0)

**1. Claude API High Failure Rate**
```
Query: span.op:ai.claude.messages.create span.status:error
Condition: Error rate > 5%
Alert: Slack + PagerDuty
```

**2. POC Creation Failures**
```
Query: span.op:poc.create span.status:error
Condition: Error rate > 2%
Alert: Slack
```

**3. High Claude API Costs**
```
Query: span.op:ai.claude.messages.create
        | sum(cost_usd)
Condition: Daily cost > $50
Alert: Email + Slack
```

### High Priority (P1)

**4. Slow Claude API Response**
```
Query: span.op:ai.claude.messages.create
Condition: p95(duration_ms) > 30000
Alert: Slack
```

**5. Low Analysis Quality**
```
Query: span.op:ai.analyze
        | avg(test_cases_generated)
Condition: Average < 3 test cases generated
Alert: Email
```

---

## 🔍 Example Queries for Common Questions

### "How much is Claude API costing us?"

```
span.op:ai.claude.messages.create
| sum(cost_usd) by day
| sum(total_tokens) by day
```

### "Which POCs are most active?"

```
span.op:testcase.toggle
| count() by poc_id
| order by count desc
```

### "What's the average time to complete a POC?"

```
span.op:poc.create
| join span.op:db.poc.recalculate on poc_id
| where poc_completion_percentage = 100
| avg(duration)
```

### "Which test case categories are completed most?"

```
testcase.completed
| count() by category
| order by count desc
```

### "What's our POC success rate?"

```
span.op:poc.create
| count() as total_pocs

span.op:db.poc.recalculate
| where poc_completion_percentage >= 80
| count() as successful_pocs

| select (successful_pocs / total_pocs * 100) as success_rate
```

---

## 📈 What You Can Track Now

### Business Metrics ✅
- POC creation rate
- POC success rate (completion %)
- Customer engagement (test case completions)
- Time to first test case completion
- Average POC duration

### AI/ML Metrics ✅
- Claude API response time
- Token usage per analysis
- Cost per analysis
- Cost per POC
- Analysis quality (# criteria/test cases generated)

### Performance Metrics ✅
- API response times
- Database query performance
- Error rates by operation
- Operation success rates

### User Behavior ✅
- Feature adoption (who uses Gong analysis)
- Test case completion patterns
- Customer vs Sentry team activity

---

## 🚀 Next Steps

1. **View Traces in Sentry:**
   - Go to Sentry → Performance → Traces
   - Filter by `op:poc.create` or `op:ai.analyze`
   - Click on a trace to see the waterfall

2. **Create Your First Dashboard:**
   - Sentry → Dashboards → Create Dashboard
   - Add widget: "Claude API Cost Today"
   - Query: `span.op:ai.claude.messages.create | sum(cost_usd)`

3. **Set Up Alerts:**
   - Sentry → Alerts → Create Alert
   - Use the recommended alert queries above

4. **Monitor in Real-Time:**
   - Test the app (create POC, analyze transcript, complete test case)
   - Watch traces appear in Sentry Performance
   - See metrics update in real-time

---

## 💡 Pro Tips

1. **Use Trace IDs for Debugging:**
   - Each operation gets a unique trace ID
   - Share trace IDs with your team to debug issues
   - Trace IDs link frontend → backend → database → AI

2. **Track Custom Business Events:**
   - Add more `Sentry.metrics.increment()` calls
   - Track POC completions, customer milestones, etc.

3. **Correlate Errors with Business Context:**
   - When errors occur, you'll see:
     - Which POC was affected
     - What user encountered it
     - What they were trying to do

4. **Optimize Based on Data:**
   - Slow Claude API? Consider caching common analyses
   - High costs? Adjust token limits or use cheaper models for some tasks
   - Low engagement? See which test categories are ignored

---

**All instrumentation is now active! 🎉**

Start using your POC tracker and watch the data flow into Sentry!

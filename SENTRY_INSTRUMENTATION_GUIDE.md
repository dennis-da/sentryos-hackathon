# Sentry Instrumentation Guide - POC Success Tracker

## 🎯 Key Metrics to Track

### Business Metrics
- **POC Success Rate**: % of POCs that complete successfully
- **Time to First Value**: How quickly customers complete their first test case
- **Engagement Score**: Comment frequency, test case completion rate
- **AI Analysis Success Rate**: % of Gong transcripts that successfully analyze
- **Conversion Indicators**: Health scores, completion rates at POC end

### Performance Metrics
- **Claude API Latency**: Response time for transcript analysis
- **Database Query Performance**: Slow queries that impact UX
- **Page Load Times**: Dashboard, POC detail page load performance
- **Real-time Update Latency**: Time for progress bar updates

### User Experience Metrics
- **Error Rates by User Role**: Sentry team vs customer error rates
- **Feature Adoption**: Which features are used most
- **Drop-off Points**: Where users abandon POCs

---

## 📊 Custom Spans to Instrument

### 1. **POC Creation Flow**
**Why**: Track the entire POC setup process, identify bottlenecks

```typescript
// src/app/api/pocs/route.ts
import * as Sentry from '@sentry/nextjs';

export async function POST(request: NextRequest) {
  return await Sentry.startSpan(
    {
      name: 'POC Creation Flow',
      op: 'poc.create',
      attributes: {
        user_role: session.user.role,
        customer_email: customerEmail,
      }
    },
    async (span) => {
      // Create/find customer user
      const customerSpan = Sentry.startInactiveSpan({
        name: 'Find or Create Customer',
        op: 'db.user.findOrCreate',
      });

      // ... customer creation logic ...

      customerSpan?.end();

      // Create POC
      const pocSpan = Sentry.startInactiveSpan({
        name: 'Create POC Record',
        op: 'db.poc.create',
      });

      // ... POC creation logic ...

      pocSpan?.end();

      // Schedule check-in calls
      const callsSpan = Sentry.startInactiveSpan({
        name: 'Schedule Check-in Calls',
        op: 'db.checkInCalls.create',
      });

      // ... check-in calls creation ...

      callsSpan?.end();

      span.setAttributes({
        poc_id: newPOC.id,
        poc_duration_days: pocDurationDays,
        customer_is_new: !existingCustomer,
      });

      return newPOC;
    }
  );
}
```

---

### 2. **Gong Transcript Analysis (CRITICAL)**
**Why**: Track AI performance, costs, and quality

```typescript
// src/app/api/gong-transcripts/analyze/route.ts
import * as Sentry from '@sentry/nextjs';

export async function POST(request: NextRequest) {
  return await Sentry.startSpan(
    {
      name: 'Gong Transcript Analysis',
      op: 'ai.analyze',
      attributes: {
        poc_id: pocId,
        transcript_length: content.length,
        call_type: callType,
        user_role: session.user.role,
      }
    },
    async (span) => {
      let analysis;

      if (useMockData) {
        span.setAttribute('mock_data_used', true);
        // Mock data generation...
      } else {
        // Claude API call
        const claudeSpan = Sentry.startInactiveSpan({
          name: 'Claude API Call',
          op: 'ai.claude.messages.create',
          attributes: {
            model: 'claude-sonnet-4-5-20250929',
            max_tokens: 4000,
          }
        });

        try {
          const startTime = Date.now();

          const message = await anthropic.messages.create({
            model: 'claude-sonnet-4-5-20250929',
            max_tokens: 4000,
            messages: [{ role: 'user', content: analysisPrompt }],
          });

          const duration = Date.now() - startTime;

          // Track tokens and cost
          claudeSpan?.setAttributes({
            input_tokens: message.usage.input_tokens,
            output_tokens: message.usage.output_tokens,
            total_tokens: message.usage.input_tokens + message.usage.output_tokens,
            duration_ms: duration,
            stop_reason: message.stop_reason,
          });

          // Calculate approximate cost (Claude Sonnet pricing)
          const inputCost = (message.usage.input_tokens / 1_000_000) * 3.00;
          const outputCost = (message.usage.output_tokens / 1_000_000) * 15.00;
          const totalCost = inputCost + outputCost;

          claudeSpan?.setAttributes({
            cost_usd: totalCost,
            cost_per_1k_tokens: (totalCost / (message.usage.input_tokens + message.usage.output_tokens)) * 1000,
          });

          const responseText = message.content[0].type === 'text'
            ? message.content[0].text
            : '';

          analysis = JSON.parse(responseText);

          claudeSpan?.setStatus({ code: 1, message: 'Success' });
        } catch (error) {
          claudeSpan?.setStatus({ code: 2, message: error.message });
          Sentry.captureException(error, {
            tags: {
              operation: 'claude_api_call',
              poc_id: pocId,
            }
          });
          throw error;
        } finally {
          claudeSpan?.end();
        }
      }

      // Track analysis results
      span.setAttributes({
        success_criteria_count: analysis.successCriteria?.length || 0,
        test_cases_generated: analysis.testCases?.length || 0,
        pain_points_identified: analysis.painPoints?.length || 0,
        technical_requirements_count: analysis.technicalRequirements?.length || 0,
        stakeholders_identified: analysis.keyStakeholders?.length || 0,
        has_timeline: !!analysis.timeline,
      });

      // Save to database spans...
      const dbSpan = Sentry.startInactiveSpan({
        name: 'Save Analysis to Database',
        op: 'db.transaction',
      });

      // ... database operations ...

      dbSpan?.end();

      return NextResponse.json({
        transcript: savedTranscript,
        analysis,
        message: 'Success',
      });
    }
  );
}
```

---

### 3. **Test Case Completion**
**Why**: Track user engagement and progress

```typescript
// src/app/api/test-cases/[id]/complete/route.ts
export async function POST(request: NextRequest, { params }) {
  return await Sentry.startSpan(
    {
      name: 'Toggle Test Case Completion',
      op: 'testcase.toggle',
      attributes: {
        test_case_id: testCaseId,
        is_completing: isCompleted,
        user_role: session.user.role,
      }
    },
    async (span) => {
      // Update test case
      const updateSpan = Sentry.startInactiveSpan({
        name: 'Update Test Case',
        op: 'db.testcase.update',
      });

      const [updatedTestCase] = await db.update(testCases)...

      updateSpan?.end();

      // Recalculate completion
      const calcSpan = Sentry.startInactiveSpan({
        name: 'Recalculate POC Progress',
        op: 'db.poc.recalculate',
      });

      // ... calculation logic ...

      calcSpan?.setAttributes({
        poc_id: pocId,
        previous_completion: previousCompletion,
        new_completion: completionPercentage,
        completion_delta: completionPercentage - previousCompletion,
      });

      calcSpan?.end();

      span.setAttributes({
        poc_completion_percentage: completionPercentage,
        total_test_cases: totalCases,
        completed_test_cases: completedCases,
      });

      return NextResponse.json(updatedTestCase);
    }
  );
}
```

---

### 4. **Page Load Performance**
**Why**: Track frontend performance by page type

```typescript
// src/app/poc-tracker/pocs/[id]/page.tsx
import * as Sentry from '@sentry/nextjs';

export default async function POCDetailPage({ params }) {
  return await Sentry.startSpan(
    {
      name: 'POC Detail Page Load',
      op: 'pageload.server',
    },
    async (span) => {
      const user = await requireAuth();
      const resolvedParams = await params;
      const pocId = parseInt(resolvedParams.id);

      // Fetch POC data
      const fetchSpan = Sentry.startInactiveSpan({
        name: 'Fetch POC Data',
        op: 'db.poc.query',
      });

      const poc = await db.query.pocs.findFirst({
        where: eq(pocs.id, pocId),
        with: { /* ... */ },
      });

      fetchSpan?.setAttributes({
        poc_id: pocId,
        success_criteria_count: poc.successCriteria.length,
        test_cases_count: poc.testCases.length,
        comments_count: allComments.length,
        has_transcripts: transcripts.length > 0,
      });

      fetchSpan?.end();

      span.setAttributes({
        poc_id: pocId,
        poc_status: poc.status,
        poc_health_score: poc.healthScore,
        poc_completion: poc.completionPercentage,
        days_remaining: getDaysRemaining(poc.endDate),
        user_role: user.role,
        is_internal_view: user.role === 'sentry_team',
      });

      return (<POCDetailPageComponent {...} />);
    }
  );
}
```

---

### 5. **Database Query Performance**
**Why**: Identify slow queries

```typescript
// src/db/index.ts
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as Sentry from '@sentry/nextjs';
import * as schema from './schema';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

// Wrap pool.query to track performance
const originalQuery = pool.query.bind(pool);
pool.query = async (...args: any[]) => {
  return await Sentry.startSpan(
    {
      name: 'Database Query',
      op: 'db.query',
    },
    async (span) => {
      const startTime = Date.now();

      try {
        const result = await originalQuery(...args);
        const duration = Date.now() - startTime;

        span.setAttributes({
          query_duration_ms: duration,
          rows_affected: result.rowCount || 0,
        });

        // Alert on slow queries
        if (duration > 1000) {
          Sentry.captureMessage('Slow Database Query', {
            level: 'warning',
            tags: {
              query_duration: duration,
              operation: 'slow_query',
            },
          });
        }

        return result;
      } catch (error) {
        span.setStatus({ code: 2, message: error.message });
        throw error;
      }
    }
  );
};

export const db = drizzle(pool, { schema });
```

---

## 🏷️ Custom Attributes (Tags)

### User Context
```typescript
// Set on every request
Sentry.setUser({
  id: session.user.id,
  email: session.user.email,
  role: session.user.role,
});

Sentry.setTags({
  user_role: session.user.role,
  is_sentry_team: session.user.role === 'sentry_team',
});
```

### POC Context
```typescript
// Set when viewing/editing a POC
Sentry.setContext('poc', {
  poc_id: poc.id,
  poc_name: poc.name,
  status: poc.status,
  health_score: poc.healthScore,
  completion_percentage: poc.completionPercentage,
  days_remaining: getDaysRemaining(poc.endDate),
  customer_id: poc.customerId,
  has_gong_transcripts: transcripts.length > 0,
  test_cases_total: poc.testCases.length,
  test_cases_completed: poc.testCases.filter(tc => tc.isCompleted).length,
});
```

### Business Metrics
```typescript
// Track on POC completion
Sentry.setMeasurement('poc_completion_percentage', poc.completionPercentage, 'percent');
Sentry.setMeasurement('poc_health_score', poc.healthScore, 'ratio');
Sentry.setMeasurement('poc_duration_days', pocDuration, 'day');
```

---

## 📈 Key Dashboards to Create in Sentry

### 1. **POC Success Dashboard**
- POC creation rate (per day/week)
- Average completion percentage at end
- Success rate by health score
- Time to first test case completion
- Average POC duration

### 2. **AI Performance Dashboard**
- Claude API response time (p50, p95, p99)
- Token usage per analysis
- Cost per analysis
- Success rate (% of analyses that complete)
- Analysis quality metrics (# of criteria/test cases generated)

### 3. **User Engagement Dashboard**
- Test case completion rate
- Comment frequency
- Time spent per page
- Feature adoption rates
- Drop-off points

### 4. **Performance Dashboard**
- Page load times by route
- API response times
- Database query performance
- Slow query alerts
- Error rates by endpoint

---

## 🚨 Alerts to Set Up

### Critical Alerts
1. **Claude API Failures** - Alert when >5% of analyses fail
2. **Slow Database Queries** - Alert when queries take >2s
3. **POC Creation Failures** - Alert when POC creation fails
4. **High Error Rate** - Alert when error rate >1%

### Business Alerts
1. **Low Engagement** - Alert when POC has no activity for 2+ days
2. **POC at Risk** - Alert when health score drops below 50
3. **High Token Usage** - Alert when Claude API costs spike

---

## 🔍 Example Queries

### Find Slow POC Creations
```
span.op:poc.create span.duration:>5s
```

### Find Expensive Claude API Calls
```
span.op:ai.claude.messages.create cost_usd:>0.50
```

### Find POCs at Risk
```
poc.health_score:<50 poc.status:active
```

### Track AI Analysis Quality
```
span.op:ai.analyze
| avg(test_cases_generated), avg(success_criteria_count)
| group by call_type
```

---

## 💡 Pro Tips

1. **Use Breadcrumbs** for user actions:
   ```typescript
   Sentry.addBreadcrumb({
     category: 'user_action',
     message: 'User created POC',
     level: 'info',
     data: {
       poc_id: newPOC.id,
       customer_email: customerEmail,
     }
   });
   ```

2. **Track Feature Flags** if you add them later:
   ```typescript
   Sentry.setContext('feature_flags', {
     ai_analysis_enabled: true,
     slack_notifications_enabled: false,
   });
   ```

3. **Use Distributed Tracing** across API calls:
   - Trace ID flows from client → API → Claude API → Database
   - See full waterfall of all operations

4. **Monitor Real User Metrics (RUM)**:
   - Core Web Vitals (LCP, FID, CLS)
   - Time to Interactive
   - First Contentful Paint

---

## 🎯 ROI from This Instrumentation

### Development
- **Faster debugging**: See exact span where errors occur
- **Performance optimization**: Identify bottlenecks quickly
- **A/B testing**: Compare feature performance

### Business
- **Improve conversion rates**: Identify where POCs succeed/fail
- **Cost optimization**: Monitor Claude API costs
- **Customer insights**: See which features customers use most

### Operations
- **Proactive monitoring**: Catch issues before customers report them
- **SLA tracking**: Monitor API performance
- **Capacity planning**: Track resource usage trends

---

## 🚀 Next Steps

1. **Install Sentry SDK** (already done!)
2. **Add these custom spans** to critical paths
3. **Set up dashboards** in Sentry UI
4. **Configure alerts** for critical metrics
5. **Review weekly** to optimize POC success rates

---

**Remember**: Good instrumentation = Better product = Higher POC success rates! 📊

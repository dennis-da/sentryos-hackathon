import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/db';
import { gongTranscripts, successCriteria, testCases } from '@/db/schema';
import Anthropic from '@anthropic-ai/sdk';
import * as Sentry from '@sentry/nextjs';

// Check for API key
const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  console.error('ANTHROPIC_API_KEY is not set in environment variables');
}

const anthropic = new Anthropic({
  apiKey: apiKey || 'dummy-key',
});

export async function POST(request: NextRequest) {
  return await Sentry.startSpan(
    {
      name: 'Gong Transcript Analysis',
      op: 'ai.analyze',
    },
    async (span) => {
      try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== 'sentry_team') {
          span.setStatus({ code: 2, message: 'Unauthorized' });
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { pocId, content, callDate, participants, callType } = body;

        if (!pocId || !content) {
          span.setStatus({ code: 2, message: 'Missing required fields' });
          return NextResponse.json(
            { error: 'Missing required fields' },
            { status: 400 }
          );
        }

        // Set initial span attributes
        span.setAttributes({
          poc_id: pocId,
          transcript_length: content.length,
          call_type: callType || 'unknown',
          user_role: session.user.role,
          user_id: session.user.id,
        });

        // Check if API key is available - if not, use mock data in development
        const useMockData = !apiKey || apiKey === 'dummy-key';
        if (useMockData) {
          console.log('Using mock data - ANTHROPIC_API_KEY not set');
          span.setAttribute('mock_data_used', true);
        }

    // Analyze transcript with Claude
    const analysisPrompt = `You are analyzing a Gong call transcript from a Sentry proof-of-concept (POC) sales call. Extract key insights to help structure the POC for success.

TRANSCRIPT:
${content}

Please analyze this transcript and provide a structured JSON response with:

1. **successCriteria**: Array of success criteria the customer mentioned or implied (max 5-7 items)
   - Each should be specific, measurable, and clearly tied to business outcomes
   - Categorize as "must_have" or "nice_to_have"
   - Format: { description: string, priority: "must_have" | "nice_to_have" }

2. **painPoints**: Array of current pain points or challenges the customer is facing (max 5 items)
   - Focus on problems they want to solve with Sentry

3. **technicalRequirements**: Array of technical needs or integration requirements mentioned
   - Include frameworks, languages, tools they use

4. **testCases**: Array of suggested test cases based on the conversation (max 8 items)
   - Organize by category: "setup_configuration", "error_monitoring", "performance_tracking", "integrations", "alerting_workflows"
   - Format: { title: string, description: string, category: string, priority: "must_have" | "nice_to_have" }

5. **keyStakeholders**: Array of people mentioned and their concerns
   - Format: { name: string, role: string, priorities: string[] }

6. **timeline**: Any urgency indicators or timeline constraints mentioned

Respond ONLY with valid JSON, no additional text.`;

    let analysis;

    // Use mock data if API key not available
    if (useMockData) {
      console.log('Generating mock analysis data...');
      analysis = {
        successCriteria: [
          {
            description: 'Reduce mean time to resolution (MTTR) from hours to minutes',
            priority: 'must_have'
          },
          {
            description: 'Identify error-prone deployments immediately after release',
            priority: 'must_have'
          },
          {
            description: 'Prioritize error fixes based on user impact (50k+ users)',
            priority: 'must_have'
          },
          {
            description: 'Receive error notifications in Slack for immediate awareness',
            priority: 'nice_to_have'
          },
          {
            description: 'Track and resolve API timeout issues efficiently',
            priority: 'must_have'
          }
        ],
        painPoints: [
          'Production errors not caught until customers report them',
          'Difficult to track down root causes with current CloudWatch setup',
          'Hours to days to resolve issues (need minutes)',
          'Limited visibility into what\'s actually breaking and why',
          'Hard to prioritize which errors to fix first'
        ],
        technicalRequirements: [
          'React (Frontend)',
          'Node.js with Express (Backend)',
          'PostgreSQL (Database)',
          'Python (Microservice)',
          'Slack (Communication)',
          'Multiple deployments per day'
        ],
        testCases: [
          {
            title: 'Set up Error Monitoring for React Frontend',
            description: 'Configure Sentry SDK in React application to capture JavaScript errors',
            category: 'setup_configuration',
            priority: 'must_have'
          },
          {
            title: 'Configure Backend Error Tracking',
            description: 'Install and configure Sentry for Node.js/Express backend',
            category: 'setup_configuration',
            priority: 'must_have'
          },
          {
            title: 'Track API Timeout Errors',
            description: 'Set up monitoring for API timeout errors with proper context',
            category: 'error_monitoring',
            priority: 'must_have'
          },
          {
            title: 'Monitor Database Connection Errors',
            description: 'Configure alerts for PostgreSQL connection issues',
            category: 'error_monitoring',
            priority: 'must_have'
          },
          {
            title: 'Set up Deployment Tracking',
            description: 'Configure release tracking to correlate errors with deployments',
            category: 'integrations',
            priority: 'must_have'
          },
          {
            title: 'Integrate Slack Notifications',
            description: 'Set up Slack integration for real-time error alerts',
            category: 'alerting_workflows',
            priority: 'nice_to_have'
          },
          {
            title: 'Configure User Impact Prioritization',
            description: 'Set up error grouping and prioritization based on affected user count',
            category: 'alerting_workflows',
            priority: 'must_have'
          },
          {
            title: 'Test Python Microservice Monitoring',
            description: 'Verify error tracking works for Python data processing service',
            category: 'error_monitoring',
            priority: 'must_have'
          }
        ],
        keyStakeholders: [
          {
            name: 'Engineering Team',
            role: 'Development',
            priorities: ['Fast MTTR', 'Root cause identification', 'Deployment correlation']
          },
          {
            name: 'Operations',
            role: 'DevOps',
            priorities: ['Real-time alerts', 'Integration with existing tools']
          }
        ],
        timeline: 'Need immediate solution - currently losing customer trust due to production issues'
      };
    } else {
      // Claude API call with detailed instrumentation
      const claudeSpan = Sentry.startInactiveSpan({
        name: 'Claude API Call',
        op: 'ai.claude.messages.create',
      });

      try {
        console.log('Calling Claude API...');
        const startTime = Date.now();

        const message = await anthropic.messages.create({
          model: 'claude-sonnet-4-5-20250929',
          max_tokens: 4000,
          messages: [
            {
              role: 'user',
              content: analysisPrompt,
            },
          ],
        });

        const duration = Date.now() - startTime;

        console.log('Claude API response received');

        // Track tokens and cost
        const inputTokens = message.usage.input_tokens;
        const outputTokens = message.usage.output_tokens;
        const totalTokens = inputTokens + outputTokens;

        // Calculate cost (Claude Sonnet 4.5 pricing: $3/MTok input, $15/MTok output)
        const inputCost = (inputTokens / 1_000_000) * 3.00;
        const outputCost = (outputTokens / 1_000_000) * 15.00;
        const totalCost = inputCost + outputCost;

        claudeSpan?.setAttributes({
          model: 'claude-sonnet-4-5-20250929',
          max_tokens: 4000,
          input_tokens: inputTokens,
          output_tokens: outputTokens,
          total_tokens: totalTokens,
          duration_ms: duration,
          stop_reason: message.stop_reason,
          cost_usd: totalCost,
          cost_per_1k_tokens: (totalCost / totalTokens) * 1000,
        });

        // Set measurements for Sentry metrics
        Sentry.metrics.distribution('claude.api.duration', duration, {
          unit: 'millisecond',
          tags: { model: 'claude-sonnet-4-5', call_type: callType },
        });

        Sentry.metrics.distribution('claude.api.tokens', totalTokens, {
          unit: 'none',
          tags: { model: 'claude-sonnet-4-5', call_type: callType },
        });

        Sentry.metrics.distribution('claude.api.cost', totalCost, {
          unit: 'none',
          tags: { model: 'claude-sonnet-4-5', call_type: callType },
        });

        const responseText = message.content[0].type === 'text'
          ? message.content[0].text
          : '';

        console.log('Response text:', responseText.substring(0, 200) + '...');

        // Parse JSON response
        try {
          analysis = JSON.parse(responseText);
          console.log('Successfully parsed JSON');
          claudeSpan?.setStatus({ code: 1, message: 'Success' });
        } catch (parseError) {
          console.error('JSON parse error:', parseError);
          console.error('Response text that failed to parse:', responseText);
          claudeSpan?.setStatus({ code: 2, message: 'JSON parse error' });
          Sentry.captureException(parseError, {
            tags: {
              operation: 'claude_json_parse',
              poc_id: pocId,
            },
            contexts: {
              response: {
                text: responseText.substring(0, 1000),
              },
            },
          });
          return NextResponse.json(
            {
              error: 'Failed to parse AI response',
              details: 'The AI response was not valid JSON',
              response: responseText.substring(0, 500)
            },
            { status: 500 }
          );
        }
      } catch (error: any) {
        console.error('Claude API error:', error);
        console.error('Error details:', {
          message: error.message,
          status: error.status,
          type: error.type,
        });

        claudeSpan?.setStatus({ code: 2, message: error.message });
        claudeSpan?.setAttributes({
          error_type: error.type || 'unknown',
          error_status: error.status,
        });

        Sentry.captureException(error, {
          tags: {
            operation: 'claude_api_call',
            poc_id: pocId,
          },
        });

        return NextResponse.json(
          {
            error: 'Failed to analyze transcript with AI',
            details: error.message || 'Unknown error',
            type: error.type || 'unknown'
          },
          { status: 500 }
        );
      } finally {
        claudeSpan?.end();
      }
    }

    // Track analysis quality metrics
    const analysisMetrics = {
      success_criteria_count: analysis.successCriteria?.length || 0,
      test_cases_generated: analysis.testCases?.length || 0,
      pain_points_identified: analysis.painPoints?.length || 0,
      technical_requirements_count: analysis.technicalRequirements?.length || 0,
      stakeholders_identified: analysis.keyStakeholders?.length || 0,
      has_timeline: !!analysis.timeline,
    };

    span.setAttributes(analysisMetrics);

    // Set metrics for dashboard
    Sentry.metrics.gauge('analysis.quality.success_criteria', analysisMetrics.success_criteria_count, {
      tags: { call_type: callType },
    });

    Sentry.metrics.gauge('analysis.quality.test_cases', analysisMetrics.test_cases_generated, {
      tags: { call_type: callType },
    });

    // Save to database with instrumentation
    const dbSpan = Sentry.startInactiveSpan({
      name: 'Save Analysis to Database',
      op: 'db.transaction',
    });

    try {
      // Save transcript with analysis
      const [savedTranscript] = await db
        .insert(gongTranscripts)
        .values({
          pocId: parseInt(pocId),
          content,
          callDate: callDate ? new Date(callDate) : null,
          participants: participants || null,
          callType: callType || 'Discovery Call',
          metadata: analysis,
        })
        .returning();

      // Create success criteria from analysis
      let criteriaInserted = 0;
      if (analysis.successCriteria && analysis.successCriteria.length > 0) {
        const criteriaToInsert = analysis.successCriteria.map(
          (criterion: any, index: number) => ({
            pocId: parseInt(pocId),
            description: criterion.description,
            priority: criterion.priority || 'must_have',
            status: 'not_started',
            order: index,
          })
        );

        await db.insert(successCriteria).values(criteriaToInsert);
        criteriaInserted = criteriaToInsert.length;
      }

      // Create test cases from analysis
      let testCasesInserted = 0;
      if (analysis.testCases && analysis.testCases.length > 0) {
        const testCasesToInsert = analysis.testCases.map(
          (testCase: any, index: number) => ({
            pocId: parseInt(pocId),
            title: testCase.title,
          description: testCase.description,
          category: testCase.category || 'other',
          priority: testCase.priority || 'must_have',
          isCompleted: false,
          order: index,
        })
      );

        await db.insert(testCases).values(testCasesToInsert);
        testCasesInserted = testCasesToInsert.length;
      }

      dbSpan?.setAttributes({
        transcript_id: savedTranscript.id,
        criteria_inserted: criteriaInserted,
        test_cases_inserted: testCasesInserted,
      });

      dbSpan?.setStatus({ code: 1, message: 'Success' });

      // Add breadcrumb for successful analysis
      Sentry.addBreadcrumb({
        category: 'analysis',
        message: 'Successfully analyzed Gong transcript',
        level: 'info',
        data: {
          poc_id: pocId,
          criteria_count: criteriaInserted,
          test_cases_count: testCasesInserted,
        },
      });

      span.setStatus({ code: 1, message: 'Success' });

      return NextResponse.json({
        transcript: savedTranscript,
        analysis,
        message: 'Transcript analyzed and insights extracted successfully',
      });
    } catch (dbError) {
      dbSpan?.setStatus({ code: 2, message: 'Database error' });
      throw dbError;
    } finally {
      dbSpan?.end();
    }
  } catch (error) {
    console.error('Error analyzing transcript:', error);
    span.setStatus({ code: 2, message: 'Internal server error' });
    Sentry.captureException(error, {
      tags: {
        operation: 'gong_analysis',
        poc_id: pocId,
      },
    });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
    }
  );
}

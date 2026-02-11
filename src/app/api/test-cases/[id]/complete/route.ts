import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/db';
import { testCases, pocs } from '@/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import * as Sentry from '@sentry/nextjs';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return await Sentry.startSpan(
    {
      name: 'Toggle Test Case Completion',
      op: 'testcase.toggle',
    },
    async (span) => {
      try {
        const session = await getServerSession(authOptions);

        if (!session?.user) {
          span.setStatus({ code: 2, message: 'Unauthorized' });
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { isCompleted } = body;
        const resolvedParams = await params;
        const testCaseId = parseInt(resolvedParams.id);

        // Set initial attributes
        span.setAttributes({
          test_case_id: testCaseId,
          is_completing: isCompleted,
          user_role: session.user.role,
          user_id: session.user.id,
        });

        // Update test case
        const updateSpan = Sentry.startInactiveSpan({
          name: 'Update Test Case',
          op: 'db.testcase.update',
        });

        const [updatedTestCase] = await db
          .update(testCases)
          .set({
            isCompleted,
            completedAt: isCompleted ? new Date() : null,
            completedBy: isCompleted ? parseInt(session.user.id) : null,
          })
          .where(eq(testCases.id, testCaseId))
          .returning();

        updateSpan?.setAttributes({
          test_case_id: testCaseId,
          test_case_title: updatedTestCase.title,
          test_case_category: updatedTestCase.category,
          test_case_priority: updatedTestCase.priority,
        });

        updateSpan?.setStatus({ code: 1, message: 'Success' });
        updateSpan?.end();

        // Recalculate POC completion percentage
        if (updatedTestCase) {
          const pocId = updatedTestCase.pocId;

          const calcSpan = Sentry.startInactiveSpan({
            name: 'Recalculate POC Progress',
            op: 'db.poc.recalculate',
          });

          // Get current POC state
          const currentPOC = await db.query.pocs.findFirst({
            where: eq(pocs.id, pocId),
          });

          const previousCompletion = currentPOC?.completionPercentage || 0;

          // Get all test cases for this POC
          const allTestCases = await db.query.testCases.findMany({
            where: eq(testCases.pocId, pocId),
          });

          const totalCases = allTestCases.length;
          const completedCases = allTestCases.filter(tc => tc.isCompleted).length;
          const mustHaveCases = allTestCases.filter(tc => tc.priority === 'must_have').length;
          const mustHaveCompleted = allTestCases.filter(
            tc => tc.isCompleted && tc.priority === 'must_have'
          ).length;

          const completionPercentage = totalCases > 0
            ? Math.round((completedCases / totalCases) * 100)
            : 0;

          // Update POC completion percentage
          await db
            .update(pocs)
            .set({ completionPercentage })
            .where(eq(pocs.id, pocId));

          const completionDelta = completionPercentage - previousCompletion;

          calcSpan?.setAttributes({
            poc_id: pocId,
            previous_completion: previousCompletion,
            new_completion: completionPercentage,
            completion_delta: completionDelta,
            total_test_cases: totalCases,
            completed_test_cases: completedCases,
            must_have_total: mustHaveCases,
            must_have_completed: mustHaveCompleted,
          });

          calcSpan?.setStatus({ code: 1, message: 'Success' });
          calcSpan?.end();

          // Set final span attributes
          span.setAttributes({
            poc_id: pocId,
            poc_completion_percentage: completionPercentage,
            completion_delta: completionDelta,
            total_test_cases: totalCases,
            completed_test_cases: completedCases,
          });

          // Add breadcrumb
          Sentry.addBreadcrumb({
            category: 'test_case',
            message: isCompleted ? 'Test case completed' : 'Test case uncompleted',
            level: 'info',
            data: {
              test_case_id: testCaseId,
              test_case_title: updatedTestCase.title,
              poc_id: pocId,
              new_completion: completionPercentage,
            },
          });

          // Set metrics
          Sentry.metrics.gauge('poc.completion_percentage', completionPercentage, {
            tags: {
              poc_id: pocId.toString(),
            },
          });

          if (isCompleted) {
            Sentry.metrics.increment('testcase.completed', 1, {
              tags: {
                category: updatedTestCase.category,
                priority: updatedTestCase.priority,
              },
            });
          } else {
            Sentry.metrics.increment('testcase.uncompleted', 1, {
              tags: {
                category: updatedTestCase.category,
                priority: updatedTestCase.priority,
              },
            });
          }
        }

        span.setStatus({ code: 1, message: 'Success' });

        return NextResponse.json(updatedTestCase);
      } catch (error) {
        console.error('Error updating test case:', error);
        span.setStatus({ code: 2, message: 'Internal server error' });
        Sentry.captureException(error, {
          tags: {
            operation: 'testcase_toggle',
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

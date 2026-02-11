import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db } from '@/db';
import { pocs, users, checkInCalls } from '@/db/schema';
import { eq } from 'drizzle-orm';
import * as Sentry from '@sentry/nextjs';

export async function POST(request: NextRequest) {
  return await Sentry.startSpan(
    {
      name: 'POC Creation Flow',
      op: 'poc.create',
    },
    async (span) => {
      try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== 'sentry_team') {
          span.setStatus({ code: 2, message: 'Unauthorized' });
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, customerEmail, startDate, endDate } = body;

        if (!name || !customerEmail || !startDate || !endDate) {
          span.setStatus({ code: 2, message: 'Missing required fields' });
          return NextResponse.json(
            { error: 'Missing required fields' },
            { status: 400 }
          );
        }

        // Calculate POC duration
        const pocDurationMs = new Date(endDate).getTime() - new Date(startDate).getTime();
        const pocDurationDays = Math.ceil(pocDurationMs / (1000 * 60 * 60 * 24));

        // Set initial span attributes
        span.setAttributes({
          poc_name: name,
          customer_email: customerEmail,
          poc_duration_days: pocDurationDays,
          created_by_user_id: session.user.id,
          created_by_role: session.user.role,
        });

        // Find or create customer user
        const customerSpan = Sentry.startInactiveSpan({
          name: 'Find or Create Customer',
          op: 'db.user.findOrCreate',
        });

        let customer = await db.query.users.findFirst({
          where: eq(users.email, customerEmail),
        });

        const isNewCustomer = !customer;

        if (!customer) {
          const [newCustomer] = await db
            .insert(users)
            .values({
              email: customerEmail,
              name: customerEmail.split('@')[0],
              role: 'customer',
            })
            .returning();
          customer = newCustomer;
        }

        customerSpan?.setAttributes({
          customer_id: customer.id,
          customer_is_new: isNewCustomer,
        });

        customerSpan?.setStatus({ code: 1, message: 'Success' });
        customerSpan?.end();

        // Create POC
        const pocSpan = Sentry.startInactiveSpan({
          name: 'Create POC Record',
          op: 'db.poc.create',
        });

        const [newPOC] = await db
          .insert(pocs)
          .values({
            name,
            customerId: customer.id,
            sentryTeamMemberId: parseInt(session.user.id),
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            status: 'active',
            healthScore: 100,
            completionPercentage: 0,
          })
          .returning();

        pocSpan?.setAttributes({
          poc_id: newPOC.id,
          initial_health_score: 100,
          initial_completion: 0,
        });

        pocSpan?.setStatus({ code: 1, message: 'Success' });
        pocSpan?.end();

        // Create default check-in calls
        const callsSpan = Sentry.startInactiveSpan({
          name: 'Schedule Check-in Calls',
          op: 'db.checkInCalls.create',
        });

        const day3Date = new Date(new Date(startDate).getTime() + (pocDurationMs * 3 / 14));
        const day10Date = new Date(new Date(startDate).getTime() + (pocDurationMs * 10 / 14));

        await db.insert(checkInCalls).values([
          {
            pocId: newPOC.id,
            scheduledDate: day3Date,
            callType: 'Setup & Early Progress',
            isCompleted: false,
          },
          {
            pocId: newPOC.id,
            scheduledDate: day10Date,
            callType: 'Final Review & Blockers',
            isCompleted: false,
          },
        ]);

        callsSpan?.setAttributes({
          calls_scheduled: 2,
          day3_scheduled: day3Date.toISOString(),
          day10_scheduled: day10Date.toISOString(),
        });

        callsSpan?.setStatus({ code: 1, message: 'Success' });
        callsSpan?.end();

        // Set final span attributes
        span.setAttributes({
          poc_id: newPOC.id,
          customer_id: customer.id,
          customer_is_new: isNewCustomer,
          check_in_calls_scheduled: 2,
        });

        // Add breadcrumb
        Sentry.addBreadcrumb({
          category: 'poc',
          message: 'Successfully created POC',
          level: 'info',
          data: {
            poc_id: newPOC.id,
            poc_name: name,
            customer_email: customerEmail,
            duration_days: pocDurationDays,
          },
        });

        // Set metrics
        Sentry.metrics.increment('poc.created', 1, {
          tags: {
            customer_is_new: isNewCustomer.toString(),
          },
        });

        Sentry.metrics.distribution('poc.duration', pocDurationDays, {
          unit: 'day',
        });

        span.setStatus({ code: 1, message: 'Success' });

        return NextResponse.json(newPOC, { status: 201 });
      } catch (error) {
        console.error('Error creating POC:', error);
        span.setStatus({ code: 2, message: 'Internal server error' });
        Sentry.captureException(error, {
          tags: {
            operation: 'poc_creation',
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

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const allPOCs = await db.query.pocs.findMany({
      with: {
        customer: true,
        sentryTeamMember: true,
      },
    });

    return NextResponse.json(allPOCs);
  } catch (error) {
    console.error('Error fetching POCs:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

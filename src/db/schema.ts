import { pgTable, serial, text, timestamp, integer, boolean, date } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name'),
  role: text('role'),
  image: text('image'),
  email_verified: timestamp('email_verified'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// POCs table
export const pocs = pgTable('pocs', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  customer_id: integer('customer_id').references(() => users.id),
  sentry_team_member_id: integer('sentry_team_member_id').references(() => users.id),
  start_date: date('start_date'),
  end_date: date('end_date'),
  status: text('status'),
  health_score: integer('health_score'),
  completion_percentage: integer('completion_percentage'),
  notes: text('notes'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// Success Criteria table
export const successCriteria = pgTable('success_criteria', {
  id: serial('id').primaryKey(),
  poc_id: integer('poc_id').references(() => pocs.id),
  description: text('description'),
  status: text('status'),
  priority: text('priority'),
  order: integer('order'),
  notes: text('notes'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// Test Cases table
export const testCases = pgTable('test_cases', {
  id: serial('id').primaryKey(),
  poc_id: integer('poc_id').references(() => pocs.id),
  title: text('title'),
  description: text('description'),
  category: text('category'),
  instructions: text('instructions'),
  expected_outcome: text('expected_outcome'),
  priority: text('priority'),
  is_completed: boolean('is_completed').default(false),
  completed_at: timestamp('completed_at'),
  completed_by: integer('completed_by').references(() => users.id),
  order: integer('order'),
  findings: text('findings'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// Check-in Calls table
export const checkInCalls = pgTable('check_in_calls', {
  id: serial('id').primaryKey(),
  poc_id: integer('poc_id').references(() => pocs.id),
  scheduled_date: timestamp('scheduled_date'),
  call_type: text('call_type'),
  is_completed: boolean('is_completed').default(false),
  completed_at: timestamp('completed_at'),
  notes: text('notes'),
  sentiment: text('sentiment'),
  key_discussion_points: text('key_discussion_points'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const pocsRelations = relations(pocs, ({ one, many }) => ({
  customer: one(users, {
    fields: [pocs.customer_id],
    references: [users.id],
    relationName: 'customer',
  }),
  sentryTeamMember: one(users, {
    fields: [pocs.sentry_team_member_id],
    references: [users.id],
    relationName: 'sentryTeamMember',
  }),
  successCriteria: many(successCriteria),
  testCases: many(testCases),
  checkInCalls: many(checkInCalls),
}));

export const successCriteriaRelations = relations(successCriteria, ({ one }) => ({
  poc: one(pocs, {
    fields: [successCriteria.poc_id],
    references: [pocs.id],
  }),
}));

export const testCasesRelations = relations(testCases, ({ one }) => ({
  poc: one(pocs, {
    fields: [testCases.poc_id],
    references: [pocs.id],
  }),
  completedByUser: one(users, {
    fields: [testCases.completed_by],
    references: [users.id],
  }),
}));

export const checkInCallsRelations = relations(checkInCalls, ({ one }) => ({
  poc: one(pocs, {
    fields: [checkInCalls.poc_id],
    references: [pocs.id],
  }),
}));
import { pgTable, serial, text, timestamp, boolean, integer, pgEnum, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const userRoleEnum = pgEnum('user_role', ['sentry_team', 'customer']);
export const pocStatusEnum = pgEnum('poc_status', ['active', 'completed', 'archived']);
export const priorityEnum = pgEnum('priority', ['must_have', 'nice_to_have']);
export const successCriteriaStatusEnum = pgEnum('success_criteria_status', ['not_started', 'in_progress', 'met', 'not_met', 'partially_met']);
export const actionItemStatusEnum = pgEnum('action_item_status', ['pending', 'in_progress', 'completed']);
export const testCaseCategoryEnum = pgEnum('test_case_category', [
  'setup_configuration',
  'error_monitoring',
  'performance_tracking',
  'integrations',
  'alerting_workflows',
  'other'
]);

// Users table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name'),
  role: userRoleEnum('role').notNull().default('customer'),
  image: text('image'),
  emailVerified: timestamp('email_verified', { mode: 'date' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// NextAuth tables
export const accounts = pgTable('accounts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('provider_account_id').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: integer('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
});

export const sessions = pgTable('sessions', {
  id: serial('id').primaryKey(),
  sessionToken: text('session_token').notNull().unique(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

export const verificationTokens = pgTable('verification_tokens', {
  identifier: text('identifier').notNull(),
  token: text('token').notNull().unique(),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

// POCs table
export const pocs = pgTable('pocs', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  customerId: integer('customer_id').notNull().references(() => users.id),
  sentryTeamMemberId: integer('sentry_team_member_id').notNull().references(() => users.id),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date').notNull(),
  status: pocStatusEnum('status').notNull().default('active'),
  healthScore: integer('health_score').default(0), // 0-100
  completionPercentage: integer('completion_percentage').default(0), // 0-100
  notes: text('notes'), // Internal notes
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Success Criteria table
export const successCriteria = pgTable('success_criteria', {
  id: serial('id').primaryKey(),
  pocId: integer('poc_id').notNull().references(() => pocs.id, { onDelete: 'cascade' }),
  description: text('description').notNull(),
  status: successCriteriaStatusEnum('status').default('not_started'),
  priority: priorityEnum('priority').notNull().default('must_have'),
  order: integer('order').notNull().default(0),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Test Cases table
export const testCases = pgTable('test_cases', {
  id: serial('id').primaryKey(),
  pocId: integer('poc_id').notNull().references(() => pocs.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  category: testCaseCategoryEnum('category').notNull().default('other'),
  instructions: text('instructions'),
  expectedOutcome: text('expected_outcome'),
  priority: priorityEnum('priority').notNull().default('must_have'),
  isCompleted: boolean('is_completed').default(false),
  completedAt: timestamp('completed_at'),
  completedBy: integer('completed_by').references(() => users.id),
  order: integer('order').notNull().default(0),
  findings: text('findings'), // Notes from testing
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Gong Transcripts table (internal only)
export const gongTranscripts = pgTable('gong_transcripts', {
  id: serial('id').primaryKey(),
  pocId: integer('poc_id').notNull().references(() => pocs.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  callDate: timestamp('call_date'),
  participants: text('participants'),
  callType: text('call_type'), // e.g., "discovery", "technical_deep_dive", "stakeholder_meeting"
  metadata: jsonb('metadata'), // Store structured data extracted by AI
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Check-in Calls table
export const checkInCalls = pgTable('check_in_calls', {
  id: serial('id').primaryKey(),
  pocId: integer('poc_id').notNull().references(() => pocs.id, { onDelete: 'cascade' }),
  scheduledDate: timestamp('scheduled_date').notNull(),
  callType: text('call_type').notNull(), // e.g., "setup_progress", "final_review", "ad_hoc"
  isCompleted: boolean('is_completed').default(false),
  completedAt: timestamp('completed_at'),
  notes: text('notes'),
  sentiment: integer('sentiment'), // 1-5 scale
  keyDiscussionPoints: text('key_discussion_points'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Comments table
export const comments = pgTable('comments', {
  id: serial('id').primaryKey(),
  pocId: integer('poc_id').notNull().references(() => pocs.id, { onDelete: 'cascade' }),
  testCaseId: integer('test_case_id').references(() => testCases.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id),
  content: text('content').notNull(),
  isInternal: boolean('is_internal').default(false), // True = only visible to Sentry team
  sentimentScore: integer('sentiment_score'), // AI-analyzed sentiment
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Action Items table
export const actionItems = pgTable('action_items', {
  id: serial('id').primaryKey(),
  pocId: integer('poc_id').notNull().references(() => pocs.id, { onDelete: 'cascade' }),
  checkInCallId: integer('check_in_call_id').references(() => checkInCalls.id, { onDelete: 'set null' }),
  description: text('description').notNull(),
  assignedTo: integer('assigned_to').references(() => users.id),
  status: actionItemStatusEnum('status').default('pending'),
  dueDate: timestamp('due_date'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  pocsAsCustomer: many(pocs, { relationName: 'customer' }),
  pocsAsSentryTeam: many(pocs, { relationName: 'sentryTeam' }),
  comments: many(comments),
  completedTestCases: many(testCases),
  assignedActionItems: many(actionItems),
}));

export const pocsRelations = relations(pocs, ({ one, many }) => ({
  customer: one(users, {
    fields: [pocs.customerId],
    references: [users.id],
    relationName: 'customer',
  }),
  sentryTeamMember: one(users, {
    fields: [pocs.sentryTeamMemberId],
    references: [users.id],
    relationName: 'sentryTeam',
  }),
  successCriteria: many(successCriteria),
  testCases: many(testCases),
  gongTranscripts: many(gongTranscripts),
  checkInCalls: many(checkInCalls),
  comments: many(comments),
  actionItems: many(actionItems),
}));

export const successCriteriaRelations = relations(successCriteria, ({ one }) => ({
  poc: one(pocs, {
    fields: [successCriteria.pocId],
    references: [pocs.id],
  }),
}));

export const testCasesRelations = relations(testCases, ({ one, many }) => ({
  poc: one(pocs, {
    fields: [testCases.pocId],
    references: [pocs.id],
  }),
  completedByUser: one(users, {
    fields: [testCases.completedBy],
    references: [users.id],
  }),
  comments: many(comments),
}));

export const gongTranscriptsRelations = relations(gongTranscripts, ({ one }) => ({
  poc: one(pocs, {
    fields: [gongTranscripts.pocId],
    references: [pocs.id],
  }),
}));

export const checkInCallsRelations = relations(checkInCalls, ({ one, many }) => ({
  poc: one(pocs, {
    fields: [checkInCalls.pocId],
    references: [pocs.id],
  }),
  actionItems: many(actionItems),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  poc: one(pocs, {
    fields: [comments.pocId],
    references: [pocs.id],
  }),
  testCase: one(testCases, {
    fields: [comments.testCaseId],
    references: [testCases.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
}));

export const actionItemsRelations = relations(actionItems, ({ one }) => ({
  poc: one(pocs, {
    fields: [actionItems.pocId],
    references: [pocs.id],
  }),
  checkInCall: one(checkInCalls, {
    fields: [actionItems.checkInCallId],
    references: [checkInCalls.id],
  }),
  assignedToUser: one(users, {
    fields: [actionItems.assignedTo],
    references: [users.id],
  }),
}));

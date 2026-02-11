import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// Create a connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Initialize Drizzle with schema
export const db = drizzle(pool, { schema });

// Export types
export type User = typeof schema.users.$inferSelect;
export type NewUser = typeof schema.users.$inferInsert;

export type POC = typeof schema.pocs.$inferSelect;
export type NewPOC = typeof schema.pocs.$inferInsert;

export type SuccessCriteria = typeof schema.successCriteria.$inferSelect;
export type NewSuccessCriteria = typeof schema.successCriteria.$inferInsert;

export type TestCase = typeof schema.testCases.$inferSelect;
export type NewTestCase = typeof schema.testCases.$inferInsert;

export type GongTranscript = typeof schema.gongTranscripts.$inferSelect;
export type NewGongTranscript = typeof schema.gongTranscripts.$inferInsert;

export type CheckInCall = typeof schema.checkInCalls.$inferSelect;
export type NewCheckInCall = typeof schema.checkInCalls.$inferInsert;

export type Comment = typeof schema.comments.$inferSelect;
export type NewComment = typeof schema.comments.$inferInsert;

export type ActionItem = typeof schema.actionItems.$inferSelect;
export type NewActionItem = typeof schema.actionItems.$inferInsert;

import { pgTable, uuid, text, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ------------------- Users -------------------
export const users = pgTable("users", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// ------------------- Interviews -------------------
export const interviews = pgTable("interviews", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  role: text("role").notNull(),
  scheduledAt: timestamp("scheduled_at").notNull(),
  status: text("status").default("scheduled"), // scheduled | completed | cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

// ------------------- Interview Sessions -------------------
export const interviewSessions = pgTable("interview_sessions", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  interviewId: uuid("interview_id")
    .references(() => interviews.id, { onDelete: "cascade" })
    .notNull(),
  transcript: jsonb("transcript"),//<transcript>
  technicalScore: integer("technical_score"),
  communicationScore: integer("communication_score"),
  overallScore: integer("overall_score"),
  strengths: jsonb("strengths"),
  improvements: jsonb("improvements"),
  createdAt: timestamp("created_at").defaultNow(),
});


// ----- Reminders for testing (can be deleted or not used if not worked properly) -----
export const reminders = pgTable("reminders", {
  id: uuid("id").default(sql`gen_random_uuid()`).primaryKey(),
  interviewId: uuid("interview_id")
    .references(() => interviews.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  reminderTime: timestamp("reminder_time").notNull(), // exact time when email should be sent
  status: text("status").default("pending"), // pending | sent | failed
  createdAt: timestamp("created_at").defaultNow(),
});
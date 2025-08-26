ALTER TABLE "interview_sessions" RENAME COLUMN "feedback" TO "technical_score";--> statement-breakpoint
ALTER TABLE "interview_sessions" ADD COLUMN "communication_score" integer;--> statement-breakpoint
ALTER TABLE "interview_sessions" ADD COLUMN "overall_score" integer;--> statement-breakpoint
ALTER TABLE "interview_sessions" ADD COLUMN "strengths" jsonb;--> statement-breakpoint
ALTER TABLE "interview_sessions" ADD COLUMN "improvements" jsonb;
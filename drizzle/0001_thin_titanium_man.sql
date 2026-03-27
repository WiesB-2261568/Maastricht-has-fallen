ALTER TABLE "inzending" ALTER COLUMN "photo_path" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "inzending" ADD COLUMN "video_path" text;
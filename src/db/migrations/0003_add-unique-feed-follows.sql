-- Custom SQL migration file, put your code below! --
ALTER TABLE "feed_follows"
	ADD CONSTRAINT "feed_follows_user_id_feed_id_unique" UNIQUE ("user_id", "feed_id");
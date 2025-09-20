CREATE SCHEMA "rabbit_hole";
--> statement-breakpoint
CREATE TYPE "rabbit_hole"."account_type" AS ENUM('artist', 'client');--> statement-breakpoint
CREATE TYPE "rabbit_hole"."commission_status" AS ENUM('pending', 'quoted', 'accepted', 'in_progress', 'delivered', 'completed', 'canceled');--> statement-breakpoint
CREATE TYPE "rabbit_hole"."conversation_type" AS ENUM('dm', 'group', 'commission');--> statement-breakpoint
CREATE TYPE "rabbit_hole"."feed_role" AS ENUM('member', 'moderator', 'admin', 'owner');--> statement-breakpoint
CREATE TYPE "rabbit_hole"."listing_kind" AS ENUM('digital', 'physical');--> statement-breakpoint
CREATE TYPE "rabbit_hole"."listing_status" AS ENUM('draft', 'published', 'paused', 'sold');--> statement-breakpoint
CREATE TYPE "rabbit_hole"."milestone_status" AS ENUM('pending', 'paid', 'delivered', 'approved', 'rejected');--> statement-breakpoint
CREATE TYPE "rabbit_hole"."notification_type" AS ENUM('like', 'follow', 'reply', 'mention', 'quote', 'repost', 'activity', 'repost_like', 'repost_repost');--> statement-breakpoint
CREATE TYPE "rabbit_hole"."order_status" AS ENUM('created', 'payment_pending', 'paid', 'processing', 'delivered', 'completed', 'canceled', 'refunded');--> statement-breakpoint
CREATE TYPE "rabbit_hole"."role" AS ENUM('guest', 'member', 'admin', 'owner');--> statement-breakpoint
CREATE TABLE "rabbit_hole"."blocked_users" (
	"blocker_id" uuid NOT NULL,
	"blocked_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reason" text
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."bookmarks" (
	"post_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"post_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"text" text NOT NULL,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."commission_listing_tags" (
	"listing_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."commission_listings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artist_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"base_price_cents" integer,
	"price_min_cents" integer,
	"price_max_cents" integer,
	"currency" char(3) DEFAULT 'USD' NOT NULL,
	"is_open" boolean DEFAULT true NOT NULL,
	"slots_total" integer,
	"slots_available" integer,
	"media" jsonb DEFAULT '[]' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."commission_milestones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"title" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"due_at" timestamp with time zone,
	"status" "rabbit_hole"."milestone_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."commission_quotes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"artist_id" uuid NOT NULL,
	"amount_cents" integer NOT NULL,
	"currency" char(3) DEFAULT 'USD' NOT NULL,
	"terms" text,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"accepted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."commission_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"listing_id" uuid,
	"client_id" uuid NOT NULL,
	"artist_id" uuid NOT NULL,
	"conversation_id" uuid,
	"title" text,
	"brief" text,
	"budget_cents" integer,
	"currency" char(3) DEFAULT 'USD' NOT NULL,
	"status" "rabbit_hole"."commission_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."conversation_participants" (
	"conversation_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"left_at" timestamp with time zone,
	"last_read_message_id" bigint
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "rabbit_hole"."conversation_type" NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."digital_deliveries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_item_id" bigint NOT NULL,
	"file_url" text NOT NULL,
	"file_hash" text,
	"license" text,
	"expires_at" timestamp with time zone,
	"download_limit" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."e2ee_devices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"device_label" text,
	"enc_pub" text NOT NULL,
	"sign_pub" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."e2ee_prekeys" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "rabbit_hole"."e2ee_prekeys_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"device_id" uuid NOT NULL,
	"prekey_pub" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"consumed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."e2ee_user_keys" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"enc_pub" text NOT NULL,
	"sign_pub" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"rotated_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."feed_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"feed_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "rabbit_hole"."feed_role" NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"is_liked" boolean DEFAULT false NOT NULL,
	"liked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."feed_stats" (
	"feed_id" uuid PRIMARY KEY NOT NULL,
	"member_count" integer DEFAULT 0 NOT NULL,
	"post_count" integer DEFAULT 0 NOT NULL,
	"like_count" integer DEFAULT 0 NOT NULL,
	"last_activity" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."feeds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"avatar_url" text,
	"cover_url" text,
	"owner_id" uuid NOT NULL,
	"url" text NOT NULL,
	"is_public" boolean DEFAULT true NOT NULL,
	"member_count" integer DEFAULT 0 NOT NULL,
	"post_count" integer DEFAULT 0 NOT NULL,
	"like_count" integer DEFAULT 0 NOT NULL,
	"accent_color" text,
	"rules" jsonb,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "feeds_url_unique" UNIQUE("url")
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."follows" (
	"follower_id" uuid NOT NULL,
	"following_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."invite_keys" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"account_type" "rabbit_hole"."account_type" NOT NULL,
	"created_by" uuid NOT NULL,
	"used_by" uuid,
	"used_at" timestamp with time zone,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invite_keys_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."likes" (
	"post_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."listing_tags" (
	"listing_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."listings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artist_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"media" jsonb DEFAULT '[]' NOT NULL,
	"kind" "rabbit_hole"."listing_kind" NOT NULL,
	"status" "rabbit_hole"."listing_status" DEFAULT 'draft' NOT NULL,
	"price_cents" integer NOT NULL,
	"currency" char(3) DEFAULT 'USD' NOT NULL,
	"inventory" integer DEFAULT 0 NOT NULL,
	"license" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."message_envelopes" (
	"message_id" bigint NOT NULL,
	"recipient_user_id" uuid NOT NULL,
	"key_enc" text NOT NULL,
	"algo" text DEFAULT 'x25519-sealed' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."messages" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "rabbit_hole"."messages_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"conversation_id" uuid NOT NULL,
	"sender_user_id" uuid NOT NULL,
	"sender_device_id" uuid,
	"cipher_algo" text DEFAULT 'xchacha20poly1305' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"nonce" text NOT NULL,
	"ciphertext" text NOT NULL,
	"auth_tag" text,
	"attachments" jsonb,
	"blind_index" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"edited_at" timestamp with time zone,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."messages_blind_index" (
	"message_id" bigint NOT NULL,
	"index_name" text NOT NULL,
	"index_value" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" "rabbit_hole"."notification_type" NOT NULL,
	"actor_id" uuid NOT NULL,
	"post_id" uuid,
	"comment_id" uuid,
	"feed_id" uuid,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"read_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."order_items" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "rabbit_hole"."order_items_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"order_id" uuid NOT NULL,
	"listing_id" uuid NOT NULL,
	"title" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price_cents" integer NOT NULL,
	"currency" char(3) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"buyer_id" uuid NOT NULL,
	"seller_id" uuid NOT NULL,
	"status" "rabbit_hole"."order_status" DEFAULT 'created' NOT NULL,
	"currency" char(3) NOT NULL,
	"subtotal_cents" integer NOT NULL,
	"fees_cents" integer DEFAULT 0 NOT NULL,
	"total_cents" integer NOT NULL,
	"provider" text DEFAULT 'stripe' NOT NULL,
	"provider_payment_intent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."post_impressions" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "rabbit_hole"."post_impressions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"post_id" uuid NOT NULL,
	"viewer_id" uuid,
	"anon_key" uuid,
	"viewer_key" uuid GENERATED ALWAYS AS (COALESCE(viewer_id, anon_key)) STORED,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"author_id" uuid NOT NULL,
	"text" text,
	"images" jsonb DEFAULT '[]' NOT NULL,
	"like_count" integer DEFAULT 0 NOT NULL,
	"repost_count" integer DEFAULT 0 NOT NULL,
	"comment_count" integer DEFAULT 0 NOT NULL,
	"bookmark_count" integer DEFAULT 0 NOT NULL,
	"feed_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."posts_stats" (
	"post_id" uuid PRIMARY KEY NOT NULL,
	"views_total" bigint DEFAULT 0 NOT NULL,
	"unique_viewers" bigint DEFAULT 0 NOT NULL,
	"last_view_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."reposts" (
	"post_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"slug" text NOT NULL,
	"label" text NOT NULL,
	CONSTRAINT "tags_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."user_settings" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"likes_notifications" text DEFAULT 'everyone' NOT NULL,
	"follows_notifications" text DEFAULT 'everyone' NOT NULL,
	"replies_notifications" text DEFAULT 'everyone' NOT NULL,
	"mentions_notifications" text DEFAULT 'everyone' NOT NULL,
	"quotes_notifications" text DEFAULT 'everyone' NOT NULL,
	"reposts_notifications" text DEFAULT 'everyone' NOT NULL,
	"activity_notifications" text DEFAULT 'everyone' NOT NULL,
	"repost_likes_notifications" text DEFAULT 'everyone' NOT NULL,
	"repost_reposts_notifications" text DEFAULT 'everyone' NOT NULL,
	"push_notifications" boolean DEFAULT true NOT NULL,
	"email_notifications" boolean DEFAULT true NOT NULL,
	"show_online_status" boolean DEFAULT true NOT NULL,
	"allow_direct_messages" text DEFAULT 'everyone' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rabbit_hole"."users" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"display_name" text NOT NULL,
	"account_type" "rabbit_hole"."account_type" NOT NULL,
	"role" "rabbit_hole"."role" NOT NULL,
	"is_premium" boolean DEFAULT false NOT NULL,
	"is_private" boolean DEFAULT false NOT NULL,
	"avatar_url" text,
	"cover_url" text,
	"accent_color" text,
	"bio" text,
	"stripe_customer_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_stripe_customer_id_unique" UNIQUE("stripe_customer_id")
);
--> statement-breakpoint
DROP TABLE "blocked_users" CASCADE;--> statement-breakpoint
DROP TABLE "bookmarks" CASCADE;--> statement-breakpoint
DROP TABLE "comments" CASCADE;--> statement-breakpoint
DROP TABLE "commission_listing_tags" CASCADE;--> statement-breakpoint
DROP TABLE "commission_listings" CASCADE;--> statement-breakpoint
DROP TABLE "commission_milestones" CASCADE;--> statement-breakpoint
DROP TABLE "commission_quotes" CASCADE;--> statement-breakpoint
DROP TABLE "commission_requests" CASCADE;--> statement-breakpoint
DROP TABLE "conversation_participants" CASCADE;--> statement-breakpoint
DROP TABLE "conversations" CASCADE;--> statement-breakpoint
DROP TABLE "digital_deliveries" CASCADE;--> statement-breakpoint
DROP TABLE "e2ee_devices" CASCADE;--> statement-breakpoint
DROP TABLE "e2ee_prekeys" CASCADE;--> statement-breakpoint
DROP TABLE "e2ee_user_keys" CASCADE;--> statement-breakpoint
DROP TABLE "feed_members" CASCADE;--> statement-breakpoint
DROP TABLE "feed_stats" CASCADE;--> statement-breakpoint
DROP TABLE "feeds" CASCADE;--> statement-breakpoint
DROP TABLE "follows" CASCADE;--> statement-breakpoint
DROP TABLE "invite_keys" CASCADE;--> statement-breakpoint
DROP TABLE "likes" CASCADE;--> statement-breakpoint
DROP TABLE "listing_tags" CASCADE;--> statement-breakpoint
DROP TABLE "listings" CASCADE;--> statement-breakpoint
DROP TABLE "message_envelopes" CASCADE;--> statement-breakpoint
DROP TABLE "messages" CASCADE;--> statement-breakpoint
DROP TABLE "messages_blind_index" CASCADE;--> statement-breakpoint
DROP TABLE "notifications" CASCADE;--> statement-breakpoint
DROP TABLE "order_items" CASCADE;--> statement-breakpoint
DROP TABLE "orders" CASCADE;--> statement-breakpoint
DROP TABLE "post_impressions" CASCADE;--> statement-breakpoint
DROP TABLE "posts" CASCADE;--> statement-breakpoint
DROP TABLE "posts_stats" CASCADE;--> statement-breakpoint
DROP TABLE "reposts" CASCADE;--> statement-breakpoint
DROP TABLE "tags" CASCADE;--> statement-breakpoint
DROP TABLE "user_settings" CASCADE;--> statement-breakpoint
DROP TABLE "users" CASCADE;--> statement-breakpoint
DROP TYPE "public"."account_type";--> statement-breakpoint
DROP TYPE "public"."commission_status";--> statement-breakpoint
DROP TYPE "public"."conversation_type";--> statement-breakpoint
DROP TYPE "public"."feed_role";--> statement-breakpoint
DROP TYPE "public"."listing_kind";--> statement-breakpoint
DROP TYPE "public"."listing_status";--> statement-breakpoint
DROP TYPE "public"."milestone_status";--> statement-breakpoint
DROP TYPE "public"."notification_type";--> statement-breakpoint
DROP TYPE "public"."order_status";--> statement-breakpoint
DROP TYPE "public"."role";
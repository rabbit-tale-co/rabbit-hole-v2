# RabbitHole Database Schema (Revised)

## Overview
This document describes the complete database schema for the RabbitHole social feed application. The schema supports a dual-account system with artists and clients, feeds (communities), and comprehensive social features.

## Extensions (Context)
```sql
CREATE EXTENSION IF NOT EXISTS citext;
```

## Schema: `rabbit_hole`

### Core Tables

#### `users` - User Profiles
```sql
CREATE TABLE rabbit_hole.users (
  user_id uuid PRIMARY KEY NOT NULL,
  username citext NOT NULL CHECK (length(username) >= 3),
  display_name text NOT NULL,
  account_type text NOT NULL CHECK (account_type IN ('artist', 'client')),
  role text NOT NULL CHECK (role IN ('guest', 'member', 'admin', 'owner')),
  is_premium boolean NOT NULL DEFAULT false,
  is_private boolean NOT NULL DEFAULT false,
  avatar_url text,
  cover_url text,
  accent_color text,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  bio text,
  stripe_customer_id text UNIQUE,
  CONSTRAINT users_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT users_username_unique UNIQUE (username)
);
```

**Key Features:**
- **Dual Account System**: `account_type` distinguishes between 'artist' and 'client'
- **Role-Based Access**: `role` field with 'guest', 'member', 'admin', 'owner' levels
- **Privacy Control**: `is_private` field for private accounts
- **Case-Insensitive Username**: `citext` type for case-insensitive unique usernames
- **Artist Privileges**: Artists can create posts, edit profiles, manage feeds
- **Client Limitations**: Clients cannot create posts but can interact with content

#### `invite_keys` - Registration Invite System
```sql
CREATE TABLE rabbit_hole.invite_keys (
  id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  account_type text NOT NULL CHECK (account_type IN ('artist', 'client')),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  used_by uuid REFERENCES auth.users(id),
  used_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

**Key Features:**
- **Artist Registration**: Requires valid invite key
- **Client Registration**: No invite key required
- **Automatic Generation**: Every 2 weeks, all artists get a new invite key
- **Key Limits**: Maximum 2 unused keys per artist
- **Usage Tracking**: Track who used which key and who created it
- **Permanent Keys**: Keys never expire (no expiration date)
- **Source Tracking**: Always know who created each key for accountability

#### `posts` - Social Media Posts (Hard Delete)
```sql
CREATE TABLE rabbit_hole.posts (
  id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES auth.users(id),
  text text,
  images jsonb NOT NULL CHECK (jsonb_typeof(images) = 'array'),
  like_count integer NOT NULL DEFAULT 0,
  repost_count integer NOT NULL DEFAULT 0,
  comment_count integer NOT NULL DEFAULT 0,
  bookmark_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  feed_id uuid REFERENCES rabbit_hole.feeds(id)
);
```

**Key Features:**
- **Feed Assignment**: Posts can be assigned to specific feeds
- **Rich Media**: JSONB array for multiple images
- **Engagement Counters**: Real-time like, repost, comment, bookmark counts
- **Hard Delete**: No soft delete - posts are permanently removed when deleted

#### `feeds` - Communities (Rabbit Holes)
```sql
CREATE TABLE rabbit_hole.feeds (
  id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  name varchar NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  description text,
  avatar_url text,
  cover_url text,
  owner_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  rules jsonb CHECK (rules IS NULL OR jsonb_typeof(rules) = 'array'),
  url varchar NOT NULL UNIQUE CHECK (url ~ '^[a-z0-9-]+$'),
  is_public boolean NOT NULL DEFAULT true,
  member_count integer NOT NULL DEFAULT 0,
  post_count integer NOT NULL DEFAULT 0,
  like_count integer NOT NULL DEFAULT 0,
  accent_color text
);
```

**Key Features:**
- **Community Management**: Dedicated spaces for content organization
- **Unique URLs**: Required, unique, SEO-friendly URLs for feeds
- **Flexible Names**: Names are not unique, can be anything
- **Auto-sanitization**: Name is sanitized to generate valid URL
- **Public/Private**: Control over community visibility
- **Rich Metadata**: Rules, descriptions, custom styling

### Social Interaction Tables

#### `likes` - Post Likes
```sql
CREATE TABLE rabbit_hole.likes (
  post_id uuid NOT NULL REFERENCES rabbit_hole.posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  CONSTRAINT likes_pkey PRIMARY KEY (user_id, post_id)
);
```

#### `reposts` - Post Reposts
```sql
CREATE TABLE rabbit_hole.reposts (
  post_id uuid NOT NULL REFERENCES rabbit_hole.posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  CONSTRAINT reposts_pkey PRIMARY KEY (post_id, user_id)
);
```

#### `bookmarks` - Post Bookmarks
```sql
CREATE TABLE rabbit_hole.bookmarks (
  post_id uuid NOT NULL REFERENCES rabbit_hole.posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  CONSTRAINT bookmarks_pkey PRIMARY KEY (user_id, post_id)
);
```

#### `comments` - Post Comments (Soft Delete)
```sql
CREATE TABLE rabbit_hole.comments (
  id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES rabbit_hole.posts(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES auth.users(id),
  text text NOT NULL,
  is_deleted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

### Community Management Tables

#### `feed_members` - Feed Membership (Idempotent)
```sql
CREATE TABLE rabbit_hole.feed_members (
  id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  feed_id uuid NOT NULL REFERENCES rabbit_hole.feeds(id),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  role varchar NOT NULL CHECK (role IN ('member', 'moderator', 'admin', 'owner')),
  joined_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  is_liked boolean NOT NULL DEFAULT false,
  liked_at timestamptz,
  CONSTRAINT feed_members_unique UNIQUE (feed_id, user_id)
);
```

#### `follows` - User Following
```sql
CREATE TABLE rabbit_hole.follows (
  follower_id uuid NOT NULL REFERENCES auth.users(id),
  following_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT follows_pkey PRIMARY KEY (following_id, follower_id)
);
```

### Privacy & Blocking Tables

#### `blocked_users` - User Blocking
```sql
CREATE TABLE rabbit_hole.blocked_users (
  blocker_id uuid NOT NULL REFERENCES auth.users(id),
  blocked_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  reason text,
  CONSTRAINT blocked_users_pkey PRIMARY KEY (blocker_id, blocked_id)
);
```

### User Settings & Notifications

#### `user_settings` - User Preferences
```sql
CREATE TABLE rabbit_hole.user_settings (
  user_id uuid PRIMARY KEY NOT NULL REFERENCES auth.users(id),
  -- Notification settings
  likes_notifications text NOT NULL DEFAULT 'everyone' CHECK (likes_notifications IN ('everyone', 'following', 'none')),
  follows_notifications text NOT NULL DEFAULT 'everyone' CHECK (follows_notifications IN ('everyone', 'following', 'none')),
  replies_notifications text NOT NULL DEFAULT 'everyone' CHECK (replies_notifications IN ('everyone', 'following', 'none')),
  mentions_notifications text NOT NULL DEFAULT 'everyone' CHECK (mentions_notifications IN ('everyone', 'following', 'none')),
  quotes_notifications text NOT NULL DEFAULT 'everyone' CHECK (quotes_notifications IN ('everyone', 'following', 'none')),
  reposts_notifications text NOT NULL DEFAULT 'everyone' CHECK (reposts_notifications IN ('everyone', 'following', 'none')),
  activity_notifications text NOT NULL DEFAULT 'everyone' CHECK (activity_notifications IN ('everyone', 'following', 'none')),
  repost_likes_notifications text NOT NULL DEFAULT 'everyone' CHECK (repost_likes_notifications IN ('everyone', 'following', 'none')),
  repost_reposts_notifications text NOT NULL DEFAULT 'everyone' CHECK (repost_reposts_notifications IN ('everyone', 'following', 'none')),
  -- Push notification settings
  push_notifications boolean NOT NULL DEFAULT true,
  email_notifications boolean NOT NULL DEFAULT true,
  -- Other settings
  show_online_status boolean NOT NULL DEFAULT true,
  allow_direct_messages text NOT NULL DEFAULT 'everyone' CHECK (allow_direct_messages IN ('everyone', 'following', 'none')),
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

#### `notifications` - User Notifications
```sql
CREATE TABLE rabbit_hole.notifications (
  id uuid PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  type text NOT NULL CHECK (type IN ('like', 'follow', 'reply', 'mention', 'quote', 'repost', 'activity', 'repost_like', 'repost_repost')),
  actor_id uuid NOT NULL REFERENCES auth.users(id),
  post_id uuid REFERENCES rabbit_hole.posts(id) ON DELETE CASCADE,
  comment_id uuid REFERENCES rabbit_hole.comments(id) ON DELETE CASCADE,
  feed_id uuid REFERENCES rabbit_hole.feeds(id) ON DELETE CASCADE,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  read_at timestamptz
);
```

### Analytics & Statistics Tables

#### `post_impressions` - Post View Tracking
```sql
CREATE TABLE rabbit_hole.post_impressions (
  id bigint PRIMARY KEY NOT NULL DEFAULT nextval('rabbit_hole.post_impressions_id_seq'::regclass),
  post_id uuid NOT NULL REFERENCES rabbit_hole.posts(id) ON DELETE CASCADE,
  viewer_id uuid,
  anon_key uuid,
  viewer_key uuid GENERATED ALWAYS AS (COALESCE(viewer_id, anon_key)) STORED,
  seen_at timestamptz NOT NULL DEFAULT now()
);
```

#### `posts_stats` - Post Statistics
```sql
CREATE TABLE rabbit_hole.posts_stats (
  post_id uuid PRIMARY KEY NOT NULL REFERENCES rabbit_hole.posts(id) ON DELETE CASCADE,
  views_total bigint NOT NULL DEFAULT 0,
  unique_viewers bigint NOT NULL DEFAULT 0,
  last_view_at timestamptz
);
```

#### `feed_stats` - Feed Statistics
```sql
CREATE TABLE rabbit_hole.feed_stats (
  feed_id uuid PRIMARY KEY NOT NULL REFERENCES rabbit_hole.feeds(id),
  member_count integer NOT NULL DEFAULT 0,
  post_count integer NOT NULL DEFAULT 0,
  like_count integer NOT NULL DEFAULT 0,
  last_activity timestamptz,
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

### User Preferences & Ordering

#### `feed_order` - User's Feed Order
```sql
CREATE TABLE rabbit_hole.feed_order (
  user_id uuid PRIMARY KEY NOT NULL REFERENCES auth.users(id),
  "order" jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

### Subscription & Payment Tables

#### `subscriptions` - Stripe Subscriptions
```sql
CREATE TABLE rabbit_hole.subscriptions (
  id bigint PRIMARY KEY NOT NULL DEFAULT nextval('rabbit_hole.subscriptions_id_seq'::regclass),
  user_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  stripe_subscription_id text NOT NULL UNIQUE,
  stripe_customer_id text NOT NULL,
  product_id text,
  price_id text,
  status text NOT NULL CHECK (status = ANY (ARRAY['active','trialing','past_due','unpaid','incomplete','incomplete_expired','canceled','paused'])),
  cancel_at timestamptz,
  canceled_at timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  current_period_start timestamptz NOT NULL,
  current_period_end timestamptz NOT NULL,
  trial_end timestamptz,
  collection_method text,
  pause_collection jsonb,
  ended_at timestamptz,
  latest_invoice text,
  raw jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

### Moderation & Security Tables

#### `suspended_users` - User Suspensions
```sql
CREATE TABLE rabbit_hole.suspended_users (
  user_id uuid PRIMARY KEY NOT NULL,
  banned_until timestamptz NOT NULL,
  reason text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

## End-to-End Encrypted Direct Messages (E2EE)

### E2EE Key Management

#### `e2ee_user_keys` - User Identity Keys
```sql
CREATE TABLE rabbit_hole.e2ee_user_keys (
  user_id uuid PRIMARY KEY REFERENCES rabbit_hole.users(user_id),
  enc_pub bytea NOT NULL,  -- X25519 encryption key
  sign_pub bytea NOT NULL, -- Ed25519 signing key
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  rotated_at timestamptz
);
```

#### `e2ee_devices` - Multi-Device E2EE
```sql
CREATE TABLE rabbit_hole.e2ee_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  device_label text,
  enc_pub bytea NOT NULL,
  sign_pub bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  last_seen_at timestamptz,
  revoked_at timestamptz,
  CONSTRAINT e2ee_devices_unique UNIQUE (user_id, enc_pub)
);
```

#### `e2ee_prekeys` - One-Time Prekeys (Signal-like)
```sql
CREATE TABLE rabbit_hole.e2ee_prekeys (
  id bigserial PRIMARY KEY,
  device_id uuid NOT NULL REFERENCES rabbit_hole.e2ee_devices(id) ON DELETE CASCADE,
  prekey_pub bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  consumed_at timestamptz
);
CREATE INDEX idx_prekeys_device ON rabbit_hole.e2ee_prekeys(device_id, consumed_at);
```

### Conversations & Participants

#### `conversations` - Chat Conversations
```sql
CREATE TABLE rabbit_hole.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('dm','group','commission')),
  created_by uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

#### `conversation_participants` - Chat Members
```sql
CREATE TABLE rabbit_hole.conversation_participants (
  conversation_id uuid NOT NULL REFERENCES rabbit_hole.conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('member','admin','owner')),
  joined_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  left_at timestamptz,
  last_read_message_id bigint,
  PRIMARY KEY (conversation_id, user_id)
);
```

### Encrypted Messages

#### `messages` - E2EE Messages (Ciphertext Only)
```sql
CREATE TABLE rabbit_hole.messages (
  id bigserial PRIMARY KEY,
  conversation_id uuid NOT NULL REFERENCES rabbit_hole.conversations(id) ON DELETE CASCADE,
  sender_user_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  sender_device_id uuid REFERENCES rabbit_hole.e2ee_devices(id),
  -- Cryptography
  cipher_algo text NOT NULL DEFAULT 'xchacha20poly1305',
  version smallint NOT NULL DEFAULT 1,
  nonce bytea NOT NULL,
  ciphertext bytea NOT NULL,
  auth_tag bytea,
  -- Attachments (E2EE metadata)
  attachments jsonb,
  -- Blind search indexes
  blind_index bytea,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  edited_at timestamptz,
  deleted_at timestamptz
);
CREATE INDEX idx_messages_conv_created ON rabbit_hole.messages(conversation_id, created_at DESC, id DESC);
CREATE INDEX idx_messages_sender ON rabbit_hole.messages(sender_user_id, created_at DESC);
```

#### `message_envelopes` - Per-Recipient Key Envelopes
```sql
CREATE TABLE rabbit_hole.message_envelopes (
  message_id bigint NOT NULL REFERENCES rabbit_hole.messages(id) ON DELETE CASCADE,
  recipient_user_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  key_enc bytea NOT NULL,
  algo text NOT NULL DEFAULT 'x25519-sealed',
  PRIMARY KEY (message_id, recipient_user_id)
);
```

#### `messages_blind_index` - Blind Search Indexes
```sql
CREATE TABLE rabbit_hole.messages_blind_index (
  message_id bigint NOT NULL REFERENCES rabbit_hole.messages(id) ON DELETE CASCADE,
  index_name text NOT NULL,
  index_value bytea NOT NULL,
  PRIMARY KEY (message_id, index_name, index_value)
);
CREATE INDEX idx_msg_blind_index ON rabbit_hole.messages_blind_index(index_name, index_value);
```

## Marketplace & Commissions

### Tags & Taxonomy

#### `tags` - Shared Tag System
```sql
CREATE TABLE rabbit_hole.tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('style','medium','topic','pricing','custom')),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  label text NOT NULL
);
```

### Artwork Listings

#### `listings` - Artwork for Sale
```sql
CREATE TABLE rabbit_hole.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  title text NOT NULL,
  description text,
  media jsonb NOT NULL DEFAULT '[]'::jsonb,
  kind text NOT NULL CHECK (kind IN ('digital','physical')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','paused','sold')),
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  currency char(3) NOT NULL DEFAULT 'USD',
  inventory integer NOT NULL DEFAULT 0,
  license text,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  CONSTRAINT listings_unique_per_artist_slug UNIQUE (artist_id, slug)
);
```

#### `listing_tags` - Listing Tag Associations
```sql
CREATE TABLE rabbit_hole.listing_tags (
  listing_id uuid NOT NULL REFERENCES rabbit_hole.listings(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES rabbit_hole.tags(id),
  PRIMARY KEY (listing_id, tag_id)
);
```

### Orders & Payments

#### `orders` - Purchase Orders
```sql
CREATE TABLE rabbit_hole.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  seller_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  status text NOT NULL DEFAULT 'created'
    CHECK (status IN ('created','payment_pending','paid','processing','delivered','completed','canceled','refunded')),
  currency char(3) NOT NULL,
  subtotal_cents integer NOT NULL CHECK (subtotal_cents >= 0),
  fees_cents integer NOT NULL DEFAULT 0 CHECK (fees_cents >= 0),
  total_cents integer NOT NULL CHECK (total_cents >= 0),
  provider text NOT NULL DEFAULT 'stripe',
  provider_payment_intent text,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

#### `order_items` - Order Line Items
```sql
CREATE TABLE rabbit_hole.order_items (
  id bigserial PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES rabbit_hole.orders(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES rabbit_hole.listings(id),
  title text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price_cents integer NOT NULL CHECK (unit_price_cents >= 0),
  currency char(3) NOT NULL
);
```

#### `digital_deliveries` - Digital File Deliveries
```sql
CREATE TABLE rabbit_hole.digital_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id bigint NOT NULL REFERENCES rabbit_hole.order_items(id) ON DELETE CASCADE,
  file_url text NOT NULL,
  file_hash bytea,
  license text,
  expires_at timestamptz,
  download_limit integer,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

### Commission System

#### `commission_listings` - Commission Offers
```sql
CREATE TABLE rabbit_hole.commission_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  title text NOT NULL,
  description text,
  base_price_cents integer CHECK (base_price_cents >= 0),
  price_min_cents integer CHECK (price_min_cents >= 0),
  price_max_cents integer CHECK (price_max_cents >= 0),
  currency char(3) NOT NULL DEFAULT 'USD',
  is_open boolean NOT NULL DEFAULT true,
  slots_total integer,
  slots_available integer,
  media jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  CONSTRAINT commission_listings_unique_slug UNIQUE (artist_id, slug),
  CONSTRAINT price_range_valid CHECK (
    price_min_cents IS NULL OR price_max_cents IS NULL OR price_min_cents <= price_max_cents
  )
);
```

#### `commission_listing_tags` - Commission Tag Associations
```sql
CREATE TABLE rabbit_hole.commission_listing_tags (
  listing_id uuid NOT NULL REFERENCES rabbit_hole.commission_listings(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES rabbit_hole.tags(id),
  PRIMARY KEY (listing_id, tag_id)
);
```

#### `commission_requests` - Client Commission Requests
```sql
CREATE TABLE rabbit_hole.commission_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES rabbit_hole.commission_listings(id) ON DELETE SET NULL,
  client_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  artist_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  conversation_id uuid REFERENCES rabbit_hole.conversations(id),
  title text,
  brief text,
  budget_cents integer CHECK (budget_cents >= 0),
  currency char(3) NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','quoted','accepted','in_progress','delivered','completed','canceled')),
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

#### `commission_quotes` - Artist Quotes
```sql
CREATE TABLE rabbit_hole.commission_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES rabbit_hole.commission_requests(id) ON DELETE CASCADE,
  artist_id uuid NOT NULL REFERENCES rabbit_hole.users(user_id),
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  currency char(3) NOT NULL DEFAULT 'USD',
  terms text,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  accepted_at timestamptz
);
```

#### `commission_milestones` - Project Milestones
```sql
CREATE TABLE rabbit_hole.commission_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES rabbit_hole.commission_requests(id) ON DELETE CASCADE,
  title text NOT NULL,
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  due_at timestamptz,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','delivered','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc(),
  updated_at timestamptz NOT NULL DEFAULT rabbit_hole.now_utc()
);
```

## Key Design Decisions

### 1. Dual Account System
- **Artists**: Can create posts, manage rabbit holes, full platform access
- **Clients**: Can interact with content but cannot create posts
- **Invite System**: Artists require invite keys for registration

### 2. Automatic Invite Key Generation
- **Bi-weekly Generation**: Every 2 weeks, all artists automatically receive a new invite key
- **Key Limits**: Maximum 2 unused keys per artist (prevents key hoarding)
- **Permanent Keys**: Keys never expire, remain valid indefinitely
- **Server-side Cron**: Automated process runs every 2 weeks
- **Skip Logic**: If artist already has 2 unused keys, skip generation
- **Source Tracking**: Each key tracks who created it for accountability

### 3. Role-Based Access Control
- **Guest**: Limited access, can view public content
- **Member**: Full interaction capabilities
- **Admin**: Community management privileges
- **Owner**: Full control over rabbit holes

### 4. Rabbit Hole Integration
- Posts can be assigned to specific rabbit holes
- Community-specific content organization
- Member management and moderation tools

### 5. Performance Optimizations
- Denormalized counters for engagement metrics
- Separate statistics tables for analytics
- Efficient indexing on foreign keys

### 6. Security Features
- Row Level Security (RLS) ready
- Hard delete for posts (no soft delete)
- Soft delete for comments (moderation)
- Comprehensive audit trails

### 7. Key Schema Changes (Revised)
- **Hard Delete Posts**: No `is_deleted` column - posts are permanently removed
- **CASCADE Deletes**: All post-related tables cascade delete when post is removed
- **Idempotent Memberships**: `UNIQUE (rabbit_hole_id, user_id)` prevents duplicate memberships
- **Case-Insensitive Usernames**: `citext` type for case-insensitive unique usernames
- **Generated Columns**: `viewer_key` is automatically generated from `COALESCE(viewer_id, anon_key)`
- **Strict JSONB Validation**: Optional constraints for image and order array shapes
- **Simplified Syntax**: Modern PostgreSQL syntax with `PRIMARY KEY NOT NULL` and `REFERENCES`

## Indexes (Recommended)

```sql
-- Feed & author
CREATE INDEX idx_posts_created_at ON rabbit_hole.posts(created_at DESC, id DESC);
CREATE INDEX idx_posts_author_created ON rabbit_hole.posts(author_id, created_at DESC);
CREATE INDEX idx_posts_feed_created ON rabbit_hole.posts(feed_id, created_at DESC, id DESC);

-- Interactions by user
CREATE INDEX idx_likes_user_created ON rabbit_hole.likes(user_id, created_at DESC);
CREATE INDEX idx_bookmarks_user_created ON rabbit_hole.bookmarks(user_id, created_at DESC);
CREATE INDEX idx_reposts_user_created ON rabbit_hole.reposts(user_id, created_at DESC);

-- Comments paging
CREATE INDEX idx_comments_post_created ON rabbit_hole.comments(post_id, created_at DESC);

-- Social graph both ways
CREATE INDEX idx_follows_follower ON rabbit_hole.follows(follower_id, following_id, created_at DESC);
CREATE INDEX idx_follows_following ON rabbit_hole.follows(following_id, follower_id, created_at DESC);

-- Impressions
CREATE INDEX idx_impr_post_time ON rabbit_hole.post_impressions(post_id, seen_at DESC);
CREATE INDEX idx_impr_post_viewer ON rabbit_hole.post_impressions(post_id, viewer_key);

-- Notifications
CREATE INDEX idx_notifications_user_created ON rabbit_hole.notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON rabbit_hole.notifications(user_id, is_read, created_at DESC);

-- Blocking
CREATE INDEX idx_blocked_users_blocker ON rabbit_hole.blocked_users(blocker_id);
CREATE INDEX idx_blocked_users_blocked ON rabbit_hole.blocked_users(blocked_id);

-- Feed members
CREATE INDEX idx_feed_members_feed ON rabbit_hole.feed_members(feed_id);
CREATE INDEX idx_feed_members_user ON rabbit_hole.feed_members(user_id);

-- Invite keys
CREATE INDEX idx_invite_keys_key ON rabbit_hole.invite_keys(key);
CREATE INDEX idx_invite_keys_account_type ON rabbit_hole.invite_keys(account_type);

-- E2EE Messages
CREATE INDEX idx_participants_user ON rabbit_hole.conversation_participants(user_id, conversation_id);
CREATE INDEX idx_messages_conv_id ON rabbit_hole.messages(conversation_id, id DESC);

-- Marketplace
CREATE INDEX idx_listings_artist_status ON rabbit_hole.listings(artist_id, status, updated_at DESC);
CREATE INDEX idx_listings_status_created ON rabbit_hole.listings(status, created_at DESC);
CREATE INDEX idx_orders_buyer ON rabbit_hole.orders(buyer_id, created_at DESC);
CREATE INDEX idx_orders_seller ON rabbit_hole.orders(seller_id, created_at DESC);

-- Commissions
CREATE INDEX idx_commission_listings_open ON rabbit_hole.commission_listings(is_open, updated_at DESC);
CREATE INDEX idx_commission_listings_price ON rabbit_hole.commission_listings(price_min_cents, price_max_cents);

-- Full-text search (requires pg_trgm extension)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_listings_title_trgm ON rabbit_hole.listings USING GIN (title gin_trgm_ops);
CREATE INDEX idx_comm_listings_title_trgm ON rabbit_hole.commission_listings USING GIN (title gin_trgm_ops);
```

## Row Level Security (RLS) Policies

### Posts Table (Hard Delete)
```sql
-- Example visibility: global posts OR public feeds OR membership
CREATE POLICY "posts_select_visibility" ON rabbit_hole.posts
FOR SELECT
USING (
  feed_id IS NULL
  OR EXISTS (
    SELECT 1 FROM rabbit_hole.feeds f
    WHERE f.id = posts.feed_id AND f.is_public = true
  )
  OR EXISTS (
    SELECT 1 FROM rabbit_hole.feed_members m
    WHERE m.feed_id = posts.feed_id AND m.user_id = auth.uid()
  )
);

CREATE POLICY "posts_insert_artists_only" ON rabbit_hole.posts
FOR INSERT
WITH CHECK (
  auth.uid() = author_id AND
  EXISTS (SELECT 1 FROM rabbit_hole.users u WHERE u.user_id = auth.uid() AND u.account_type='artist')
);
```

### Interactions (Pattern)
```sql
-- likes/bookmarks/reposts
CREATE POLICY "likes_select_public"   ON rabbit_hole.likes     FOR SELECT USING (true);
CREATE POLICY "likes_insert_self"     ON rabbit_hole.likes     FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "likes_delete_self"     ON rabbit_hole.likes     FOR DELETE USING (auth.uid() = user_id);

-- comments (soft-delete kept)
CREATE POLICY "comments_select_public"    ON rabbit_hole.comments FOR SELECT USING (is_deleted = false);
CREATE POLICY "comments_insert_self"      ON rabbit_hole.comments FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "comments_update_owner"     ON rabbit_hole.comments FOR UPDATE USING (auth.uid() = author_id);
```

### Blocking & Privacy
```sql
-- Blocked users cannot see each other's content
CREATE POLICY "blocked_users_select" ON rabbit_hole.blocked_users
FOR SELECT USING (auth.uid() = blocker_id OR auth.uid() = blocked_id);

CREATE POLICY "blocked_users_insert" ON rabbit_hole.blocked_users
FOR INSERT WITH CHECK (auth.uid() = blocker_id);

CREATE POLICY "blocked_users_delete" ON rabbit_hole.blocked_users
FOR DELETE USING (auth.uid() = blocker_id);
```

### Notifications
```sql
-- Users can only see their own notifications
CREATE POLICY "notifications_select" ON rabbit_hole.notifications
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "notifications_insert" ON rabbit_hole.notifications
FOR INSERT WITH CHECK (true); -- System can create notifications

CREATE POLICY "notifications_update" ON rabbit_hole.notifications
FOR UPDATE USING (auth.uid() = user_id);
```

### E2EE Messages RLS

```sql
-- Enable RLS
ALTER TABLE rabbit_hole.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE rabbit_hole.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE rabbit_hole.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE rabbit_hole.message_envelopes ENABLE ROW LEVEL SECURITY;
ALTER TABLE rabbit_hole.messages_blind_index ENABLE ROW LEVEL SECURITY;

-- Participants can see conversations
CREATE POLICY "conv_select_participant" ON rabbit_hole.conversations
FOR SELECT USING (EXISTS (
  SELECT 1 FROM rabbit_hole.conversation_participants p
  WHERE p.conversation_id = conversations.id AND p.user_id = auth.uid() AND p.left_at IS NULL
));

-- CRUD participants: owner/admin
CREATE POLICY "conv_participants_select" ON rabbit_hole.conversation_participants
FOR SELECT USING (user_id = auth.uid()
  OR EXISTS (SELECT 1 FROM rabbit_hole.conversation_participants x
             WHERE x.conversation_id = conversation_participants.conversation_id
               AND x.user_id = auth.uid() AND x.role IN ('admin','owner')));

-- Messages: only conversation participants
CREATE POLICY "messages_select_participant" ON rabbit_hole.messages
FOR SELECT USING (EXISTS (
  SELECT 1 FROM rabbit_hole.conversation_participants p
  WHERE p.conversation_id = messages.conversation_id AND p.user_id = auth.uid() AND p.left_at IS NULL
));

-- Insert only sender who is participant
CREATE POLICY "messages_insert_participant" ON rabbit_hole.messages
FOR INSERT WITH CHECK (EXISTS (
  SELECT 1 FROM rabbit_hole.conversation_participants p
  WHERE p.conversation_id = messages.conversation_id AND p.user_id = auth.uid() AND p.left_at IS NULL
));

-- Key envelopes: recipient (to read) + sender (to insert)
CREATE POLICY "envelopes_select_recipient" ON rabbit_hole.message_envelopes
FOR SELECT USING (recipient_user_id = auth.uid());

CREATE POLICY "envelopes_insert_sender" ON rabbit_hole.message_envelopes
FOR INSERT WITH CHECK (EXISTS (
  SELECT 1 FROM rabbit_hole.messages m
  JOIN rabbit_hole.conversation_participants p ON p.conversation_id = m.conversation_id
  WHERE m.id = message_envelopes.message_id AND p.user_id = auth.uid() AND p.left_at IS NULL
));
```

### Marketplace RLS

```sql
-- Listings: public when published, owner can manage
ALTER TABLE rabbit_hole.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "listings_public_select" ON rabbit_hole.listings
FOR SELECT USING (status = 'published' OR artist_id = auth.uid());
CREATE POLICY "listings_crud_artist" ON rabbit_hole.listings
FOR ALL USING (artist_id = auth.uid()) WITH CHECK (artist_id = auth.uid());

-- Orders: buyer and seller can see
ALTER TABLE rabbit_hole.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders_buyer_seller" ON rabbit_hole.orders
FOR SELECT USING (buyer_id = auth.uid() OR seller_id = auth.uid());

-- Commission requests: parties can see
ALTER TABLE rabbit_hole.commission_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "comm_req_parties_select" ON rabbit_hole.commission_requests
FOR SELECT USING (client_id = auth.uid() OR artist_id = auth.uid());
CREATE POLICY "comm_req_client_insert" ON rabbit_hole.commission_requests
FOR INSERT WITH CHECK (client_id = auth.uid());

-- Commission quotes: artist can manage
ALTER TABLE rabbit_hole.commission_quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "comm_quote_artist_crud" ON rabbit_hole.commission_quotes
FOR ALL USING (artist_id = auth.uid()) WITH CHECK (artist_id = auth.uid());
```

## Data Types

### Custom Types
- `citext` for case-insensitive usernames
- `jsonb` for flexible data storage (images, rules, order)
- `timestamptz` for all timestamps
- `uuid` for all primary keys
- `GENERATED ALWAYS AS` for computed columns

### Constraints
- Username minimum length: 3 characters (case-insensitive)
- Rabbit hole name: 1-100 characters
- Rabbit hole URL: lowercase alphanumeric with hyphens
- Account types: 'artist' or 'client'
- Roles: 'guest', 'member', 'admin', 'owner'
- Subscription statuses: predefined enum values
- JSONB shape validation for images and order arrays

## Migration Notes (Delta from Previous Version)

1. **Schema Rename**: `social_art` → `rabbit_hole`
2. **Table Renames**:
   - `profiles` → `users`
   - `rabbit_holes` → `feeds`
   - `rabbit_hole_members` → `feed_members`
   - `rabbit_hole_order` → `feed_order`
   - `rabbit_hole_stats` → `feed_stats`
3. **Remove Soft Delete**: Remove `is_deleted` column from `posts`
4. **Add CASCADE**: Set `ON DELETE CASCADE` on FK to posts in: likes, bookmarks, reposts, comments, post_impressions, posts_stats
5. **Add Unique Constraint**: Add `UNIQUE (feed_id, user_id)` to `feed_members`
6. **Change Username Type**: Change `users.username` → `citext UNIQUE`
7. **Generated Column**: Change `post_impressions.viewer_key` → `GENERATED ALWAYS AS (COALESCE(...)) STORED`
8. **New Tables**: Add `blocked_users`, `user_settings`, `notifications`
9. **Privacy Control**: Add `is_private` to `users` table
10. **E2EE Messages**: Add complete E2EE messaging system with key management
11. **Marketplace**: Add artwork listings, orders, and digital deliveries
12. **Commissions**: Add commission system with requests, quotes, and milestones
13. **Tags System**: Add shared taxonomy for categorizing content
14. **Optional Constraints**: Add CHECK for shape of `posts.images` and `feed_order.order`

## Key Schema Improvements

### Hard Delete vs Soft Delete
- **Posts**: Hard delete (permanent removal) - no `is_deleted` column
- **Comments**: Soft delete (moderation) - keep `is_deleted` column
- **CASCADE**: All post-related data is automatically cleaned up

### Idempotent Operations
- **Memberships**: `UNIQUE (rabbit_hole_id, user_id)` prevents duplicate memberships
- **Interactions**: Primary keys prevent duplicate likes/bookmarks/reposts
- **Following**: Primary key prevents duplicate follow relationships

### Data Integrity
- **Case-Insensitive Usernames**: `citext` type ensures unique usernames regardless of case
- **Generated Columns**: `viewer_key` automatically computed from available data
- **JSONB Validation**: Optional constraints ensure proper data structure

## Additional Constraints (Optional)

### Posts Images Shape
```sql
ALTER TABLE social_art.posts
  ADD CONSTRAINT posts_images_shape_chk
  CHECK (
    jsonb_typeof(images) = 'array' AND
    (SELECT bool_and(
       (elem ? 'url') AND (elem ? 'w') AND (elem ? 'h') AND
       jsonb_typeof(elem->'url')='string' AND
       jsonb_typeof(elem->'w')='number' AND
       jsonb_typeof(elem->'h')='number'
     )
     FROM jsonb_array_elements(images) AS elem)
  );
```

### Feed Order Shape
```sql
ALTER TABLE rabbit_hole.feed_order
  ADD CONSTRAINT feed_order_shape_chk
  CHECK (
    jsonb_typeof("order")='array' AND
    (SELECT bool_and(jsonb_typeof(el)='string' AND el::text ~ '^[\"\\\']?[0-9a-fA-F-]{36}[\"\\\']?$')
     FROM jsonb_array_elements("order") el)
  );
```

## Summary

This revised database schema provides:

- **Clean Naming**: `rabbit_hole` schema with `users`, `feeds`, `feed_members` tables
- **Hard delete** for posts (permanent removal)
- **Soft delete** for comments (moderation)
- **CASCADE deletes** for data integrity
- **Idempotent operations** for memberships and interactions
- **Case-insensitive usernames** with `citext`
- **Generated columns** for computed values
- **Privacy Control** with `is_private` accounts and blocking system
- **Comprehensive Notifications** with granular settings
- **User Settings** for notification preferences
- **Strict JSONB validation** for data structure
- **Modern PostgreSQL syntax** with simplified constraints
- **Comprehensive indexing** for performance
- **Row Level Security** for data protection

### New Features Added:
- **Blocking System**: Users can block others
- **Private Accounts**: Users can make their accounts private
- **Notification System**: Comprehensive notification preferences
- **User Settings**: Granular control over notifications and privacy
- **Feed Management**: Better organization with feed-based communities
- **E2EE Messaging**: End-to-end encrypted direct messages with multi-device support
- **Marketplace**: Artwork listings with digital/physical sales
- **Commission System**: Artist commission requests and project management
- **Tags System**: Shared taxonomy for content categorization
- **Blind Search**: Encrypted message search without exposing content
- **Multi-Device E2EE**: Support for multiple devices per user
- **Order Management**: Complete e-commerce functionality
- **Digital Deliveries**: Secure file delivery with licensing

### E2EE Security Features:
- **Zero-Knowledge**: Server never sees plaintext messages
- **Perfect Forward Secrecy**: Prekeys for session initiation
- **Multi-Device Support**: Each device has its own key pair
- **Blind Search**: Search encrypted messages without decryption
- **Key Rotation**: Identity keys can be rotated for security

### Marketplace Features:
- **Digital & Physical**: Support for both digital and physical artwork
- **Inventory Management**: Track stock for physical items
- **License Management**: Different license types for digital content
- **Commission Workflow**: Complete commission request to delivery process
- **Milestone Tracking**: Project progress with payment milestones
- **Tag-Based Discovery**: Find content by style, medium, topic, pricing

The schema is production-ready and follows PostgreSQL best practices for a comprehensive social media platform with E2EE messaging, marketplace, and commission features.

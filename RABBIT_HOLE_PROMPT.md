# RabbitHole - Complete Next.js Social Feed App

You are an expert full-stack engineer. Generate a COMPLETE, PRODUCTION-READY Next.js app called "RabbitHole" from scratch with the exact stack and features below.

## Tech Stack (Must Use)
- Next.js (latest, App Router)
- Tailwind CSS **v4**
- shadcn/ui (latest)
- **Zod v4** (client & server validation)
- Supabase Auth (email + OAuth placeholders)
- Supabase Postgres with the **rabbit_hole** schema (see SQL at the end for context)
- Drizzle ORM (migrations + types)
- TanStack React Query (QueryClientProvider, hydration)
- Infinite scroll (useInfiniteQuery + IntersectionObserver)
- Optimistic UI (React Query `onMutate` + rollback) and optionally Next's `useOptimistic` for local feel
- Server Actions (for non-idempotent writes) + route groups `(auth)` and `(api)`
- **Biome.js** (linting and formatting)
- **JWT Authentication with Authorization headers for all server actions**
- Hooks in `hooks/`
- Types in `types/`
- Schemas in `schemas/` (Zod validation schemas)
- Mutations separated and reusable
- Loading states as **skeletons that visually mirror** the final UI (not generic bars)
- Next cache & revalidation (tags, `revalidate`, `revalidatePath/Tag`) to keep perf high

## Project Goals
We are building a minimal social feed with rabbit holes (communities) and a dual-account system:
- `/` (Main Feed): a masonry/grid feed of posts (images + text), newest first, **revalidated every 60s**. Infinite scroll. Logged-out users can browse; logged-in can like, bookmark, repost, comment.
- `/post/[id]`: post details with full media, counters, interactions, and comments (comments also infinite-scroll). Show `posts_stats` (views/unique viewers) and record an impression when the post is in viewport.
- `/following`: feed showing only posts from users you follow
- `/explore`: discover new content and rabbit holes
- `/rabbit-holes`: browse all rabbit holes (communities)
- `/rabbit-hole/[url]`: individual rabbit hole page with posts from that community
- `/user/[username]`: user profile page with their posts and stats
- `/create-rabbit-hole`: create new rabbit hole (community) - **Artist only**
- `/settings`: user settings (profile, billing, privacy, etc.)
- `/support`: support page
- `/legal/privacy` and `/legal/terms`: legal pages
- `/golden-carrot`: premium features page
- `/billing`: billing and subscription management
- (auth) route group: sign in/up pages using Supabase Auth with **invite key system**

### Dual Account System
- **Artist Accounts**: Require invite key for registration, can create posts, manage rabbit holes, full platform access
- **Client Accounts**: No invite key required, can interact with content but cannot create posts
- **Role-Based Access**: Guest, Member, Admin, Owner roles with different permissions
- **Automatic Invite System**: Every 2 weeks, all artists automatically receive a new invite key
- **Key Limits**: Maximum 2 unused keys per artist (prevents key hoarding)
- **Permanent Keys**: Keys never expire, remain valid indefinitely
- **Source Tracking**: Each key tracks who created it for accountability and moderation
- **Key Moderation**: Admin can deactivate keys if used for rule violations
- **Accountability**: Always know which artist provided a problematic key
- (api) route group: purely server-side auxiliary endpoints

## Data Model (Use)
Use our existing **rabbit_hole** schema (provided below for context). Do **NOT** attempt to create or alter DB tables in code. Instead:
- Use **Drizzle** for type-safe queries and migrations folder, but **only** generate Drizzle schema to map the tables we touch (users, posts, likes, bookmarks, reposts, comments, feeds, feed_members, notifications, etc.). Put schema in `db/schema/rabbit_hole.ts`.
- Use the Drizzle **Supabase adapter** (if supported) to preserve RLS, otherwise use `@supabase/supabase-js` for runtime reads/writes (RLS-aware) and keep Drizzle for types & migrations. Never expose the service key to the client.
- Treat `users.username` custom type as `citext` in TypeScript types (cast).

## Data Validation with Zod v4
- **Client-side Validation**: All forms use Zod schemas for real-time validation
- **Server-side Validation**: All API endpoints and Server Actions validate input with Zod
- **Type Safety**: Generate TypeScript types from Zod schemas
- **Error Handling**: Consistent error messages and validation feedback
- **Schema Organization**:
  - `schemas/auth.ts` - authentication schemas (login, register, password reset, JWT validation)
  - `schemas/post.ts` - post creation, editing, and interaction schemas
  - `schemas/user.ts` - user profile and settings schemas
  - `schemas/rabbit-hole.ts` - rabbit hole creation and management schemas
  - `schemas/media.ts` - file upload and thumbnail schemas
  - `schemas/comment.ts` - comment creation and editing schemas
  - `schemas/api.ts` - API request/response schemas
  - `schemas/jwt.ts` - JWT token validation and payload schemas (for service-to-service)
  - `schemas/permissions.ts` - role-based access control schemas
  - `schemas/rls.ts` - Row Level Security policy schemas
- **Validation Features**:
  - Real-time form validation with debounced input
  - Server-side validation with detailed error responses
  - File upload validation (type, size, dimensions)
  - Thumbnail crop validation (coordinates, dimensions)
  - URL and email format validation
  - Custom validation rules for business logic
  - JWT token validation and payload verification
  - Authorization header validation for all server actions

## JWT Authentication & Authorization

### JWT Token Management
- **Supabase JWT tokens** for authentication
- **HttpOnly cookies** for secure token storage (no client-side access)
- **Supabase SSR client** for server-side authentication
- **Token refresh** handling for expired tokens
- **Role-based access control** (Artist/Client permissions) enforced by RLS

### Server Action Security
- **Every server action MUST use Supabase SSR client**
- **No manual Authorization header parsing** (use cookies instead)
- **RLS policies** enforce permissions at database level
- **Atomic operations** prevent TOCTOU race conditions

### Authentication Flow
- **Login/Register** → JWT token generation + HttpOnly cookie
- **Client storage** → Secure HttpOnly cookies (no JS access)
- **Server actions** → Supabase SSR client reads from cookies
- **Database operations** → RLS policies enforce permissions
- **Token refresh** → Automatic token renewal before expiration

### Security Best Practices
- **Never expose Bearer tokens** in client-side JavaScript
- **Use Authorization header only** for service-to-service communication
- **RLS as primary security layer** - database enforces permissions
- **Atomic SQL operations** prevent race conditions
- **Supabase SSR client** for all server-side authentication

### Security Implementation
```typescript
// Example server action with Supabase SSR (cookies-based auth)
"use server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";

const CreatePostData = z.object({
  text: z.string().min(1).max(2000),
  images: z.array(z.object({ url: z.string().url() })).max(10)
});

export async function createPost(input: unknown) {
  const data = CreatePostData.parse(input);

  // Supabase SSR client reads session from HttpOnly cookies (no Bearer needed)
  const sb = supabaseServer();
  const { data: { user }, error } = await sb.auth.getUser();
  if (error || !user) throw new Error("Unauthorized");

  // RLS in database enforces permissions - no manual role checking needed
  const { error: e } = await sb
    .from("posts")
    .insert({ author_id: user.id, text: data.text, images: data.images });
  if (e) throw new Error(e.message);

  return { ok: true };
}
```

### Database Security (RLS)
```sql
-- Enable RLS on all tables
ALTER TABLE rabbit_hole.posts ENABLE ROW LEVEL SECURITY;

-- Only artists can insert posts + author_id must be current user
CREATE POLICY "artists_can_insert_posts" ON rabbit_hole.posts
  FOR INSERT TO authenticated
  WITH CHECK (
    author_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM rabbit_hole.users u
      WHERE u.user_id = auth.uid() AND u.account_type = 'artist'
    )
  );

-- Users can only read posts they have access to
CREATE POLICY "read_posts" ON rabbit_hole.posts
  FOR SELECT TO authenticated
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
```

### Anti-TOCTOU: Atomic Operations
```sql
-- Atomic insert with permission check (prevents race conditions)
INSERT INTO rabbit_hole.posts (id, author_id, text, images, feed_id)
SELECT gen_random_uuid(), auth.uid(), $1, $2, $3
FROM rabbit_hole.users u
WHERE u.user_id = auth.uid() AND u.account_type = 'artist';
-- 0 rows = no permission; >0 = success
```

## External Backend Server Integration
- **S3 Storage**: All file uploads (posts, avatars, covers) are handled by external backend server
- **Image Processing**: External server with ffmpeg handles:
  - Image resizing and cropping
  - Format conversion (WebP, AVIF optimization)
  - Thumbnail generation with custom crop selection
  - Video processing and compression
  - Quality optimization based on content type
  - Custom thumbnail extraction from video frames
- **API Integration**:
  - Upload endpoints: `POST /api/upload` → forwards to external server
  - Image optimization: `GET /api/image/[id]` → external server with caching
  - Video processing: `POST /api/video/process` → external server
- **Caching Strategy**:
  - CDN caching for processed images
  - Multiple size variants (thumbnail, medium, full)
  - Lazy loading with progressive enhancement

## Performance & Optimization Goals
- **Primary Goal**: All endpoints should be optimized by default, not separate "optimized" versions
- **Caching Strategy**: Use `fetch` with `{ next: { revalidate: 60, tags: ["feed"] }}` for server data loaders
- **Revalidation**: After any write (like, bookmark, comment), call `revalidateTag("post:"+postId)` and `"feed"` when it affects feed ordering
- **Data Loading**: Prefer **RSC data** for initial page loads and **React Query** for incremental/infinite fetch + optimistic mutations
- **Request Deduplication**: Implement request deduplication to prevent multiple identical requests
- **Multi-level Caching**: Use memory cache + localStorage for client-side caching
- **Streaming**: Use streaming responses for large data sets
- **Parallel Processing**: Execute independent queries in parallel
- **Smart Prefetching**: Prefetch data based on user behavior patterns
- **Bundle Optimization**: Code splitting, lazy loading, and tree shaking
- **Image Optimization**: External backend server with ffmpeg for image processing and optimization
- **S3 Storage**: External backend server handling S3 uploads, resizing, and format conversion
- **Database Optimization**: Efficient queries with proper indexing and connection pooling

## File/Folder Structure (Exact)
```
app/
├── (auth)/
│   ├── sign-in/page.tsx
│   ├── sign-up/page.tsx
│   ├── confirm/layout.tsx
│   ├── confirm/page.tsx
│   └── reset/update-password/layout.tsx
│   └── reset/update-password/page.tsx
├── (api)/
│   ├── impression/route.ts                    ← POST to log a view/impression
│   ├── upload/route.ts                        ← POST file upload → external server
│   ├── image/[id]/route.ts                    ← GET optimized image → external server
│   ├── video/process/route.ts                 ← POST video processing → external server
│   ├── thumbnail/
│   │   ├── generate/route.ts                  ← POST generate thumbnail from media
│   │   ├── crop/route.ts                      ← POST crop thumbnail with custom selection
│   │   └── preview/route.ts                   ← GET thumbnail preview
│   ├── invite/
│   │   ├── route.ts                           ← manage invite keys (admin only)
│   │   ├── validate/route.ts                  ← validate invite key
│   │   ├── generate/route.ts                  ← auto-generate keys for all artists
│   │   ├── deactivate/route.ts                ← deactivate key (admin only)
│   │   └── history/route.ts                   ← get key usage history (admin only)
│   └── roles/route.ts                         ← manage user roles (admin only)
│   ├── rabbit-holes/
│   │   ├── validate-url/route.ts              ← validate rabbit hole URL uniqueness
│   │   └── sanitize-url/route.ts              ← sanitize name to URL
│   ├── posts/
│   │   ├── route.ts
│   │   └── [id]/
│   │       ├── route.ts
│   │       ├── like/route.ts
│   │       ├── bookmark/route.ts
│   │       ├── repost/route.ts
│   │       ├── comments/route.ts
│   │       ├── stats/route.ts
│   │       └── view/route.ts
│   ├── profile/
│   │   ├── init/route.ts
│   │   ├── avatar/route.ts
│   │   ├── cover/route.ts
│   │   └── premium-status/route.ts
│   ├── rabbit-holes/
│   │   ├── route.ts
│   │   ├── discover/route.ts
│   │   ├── like/route.ts
│   │   ├── members/route.ts
│   │   ├── order/route.ts
│   │   ├── update-images/route.ts
│   │   └── [url]/
│   │       ├── route.ts
│   │       ├── avatar/route.ts
│   │       ├── cover/route.ts
│   │       ├── join/route.ts
│   │       ├── leave/route.ts
│   │       ├── membership/route.ts
│   │       └── upload/route.ts
│   ├── users/
│   │   ├── route.ts
│   │   ├── count/route.ts
│   │   ├── batch-follow-stats/route.ts
│   │   └── [username]/
│   │       ├── route.ts
│   │       ├── stats/route.ts
│   │       └── follow-stats/route.ts
│   ├── user-profile/route.ts
│   ├── user/billing/route.ts
│   ├── user/subscription-status/route.ts
│   ├── me/entitlements/route.ts
│   ├── sessions/route.ts
│   ├── stripe/
│   │   ├── webhook/route.ts
│   │   ├── customer-portal/route.ts
│   │   └── cancel-subscription/route.ts
│   ├── billing/checkout/route.ts
│   ├── create-checkout-session/route.ts
│   ├── golden-carrot/checkout/route.ts
│   ├── health/billing/route.ts
│   └── cron/sync-premium-status/route.ts
├── post/[id]/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── BanUserDialog.tsx
│   └── ConfirmDelete.tsx
├── rabbit-hole/[url]/page.tsx
├── rabbitholes/[url]/page.tsx
├── user/[username]/
│   ├── layout.tsx
│   └── page.tsx
├── following/page.tsx
├── explore/page.tsx
├── rabbit-holes/page.tsx
├── create-rabbit-hole/page.tsx
├── settings/
│   └── billing/page.tsx
├── support/
│   └── layout.tsx
│   └── page.tsx
├── legal/
│   ├── privacy/layout.tsx
│   ├── privacy/page.tsx
│   ├── terms/layout.tsx
│   ├── terms/page.tsx
│   └── data.ts
├── golden-carrot/
│   ├── layout.tsx
│   └── page.tsx
├── page.tsx                  ← main feed
├── layout.tsx                ← use the provided RootLayout BELOW, but integrate Query Provider & Supabase SSR
└── globals.css

components/
├── auth/
│   ├── AuthModal.tsx
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   ├── ForgotForm.tsx
│   ├── ShowPassword.tsx
│   ├── InviteKeyInput.tsx
│   └── AccountTypeSelector.tsx
├── admin/
│   ├── InviteKeyManager.tsx
│   ├── InviteKeyHistory.tsx
│   ├── UserRoleManager.tsx
│   ├── KeyModeration.tsx
│   └── AdminDashboard.tsx
├── feed/
│   ├── PostCard.tsx          ← one post tile with actions
│   ├── PostCard.Skeleton.tsx ← visual skeleton copy of PostCard
│   ├── Grid.tsx              ← responsive image-ratio aware grid (no layout shift)
│   ├── Index.tsx             ← main feed component
│   ├── MainFeed.tsx          ← feed container with selector
│   ├── FeedSelector.tsx      ← feed type selector
│   ├── FollowingFeed.tsx     ← following feed
│   ├── RabbitHoleFeed.tsx    ← rabbit hole specific feed
│   ├── Empty.tsx             ← empty state components
│   ├── Loading.tsx           ← loading skeletons
│   ├── HoverSlideshow.tsx    ← image slideshow on hover
│   ├── PostImpressionTracker.tsx
│   ├── PostStats.tsx         ← post statistics
│   ├── interactions/
│   │   └── social-actions.tsx ← like, bookmark, repost actions
│   └── upload/
│       ├── create-post.tsx
│       ├── post-button.tsx
│       ├── ThumbnailSelector.tsx
│       ├── ThumbnailCropEditor.tsx
│       └── MediaPreview.tsx
├── rabbit-holes/
│   ├── RabbitHolesPage.tsx
│   ├── RabbitHoleProfile.tsx
│   ├── CreateRabbitHoleDialog.tsx
│   ├── EditRabbitHoleDialog.tsx
│   ├── DeleteRabbitHoleDialog.tsx
│   ├── UrlInput.tsx
│   ├── UrlPreview.tsx
│   ├── UrlValidation.tsx
│   ├── RabbitHoleForm.tsx
│   ├── FormField.tsx
│   └── FormValidation.tsx
├── user/
│   ├── Profile.tsx
│   ├── ProfileCard.tsx
│   ├── ProfileBio.tsx
│   ├── ProfileCover.tsx
│   ├── ProfileStats.tsx
│   ├── ProfileFeedSelector.tsx
│   ├── FollowButton.tsx
│   ├── FollowDialog.tsx
│   ├── FollowSkeleton.tsx
│   ├── PremiumBadge.tsx
│   ├── Menu.tsx
│   └── Edit.tsx
├── users/
│   └── Grid.tsx
├── comments/
│   ├── Comment.tsx
│   └── Comment.Skeleton.tsx
├── settings/
│   ├── index.tsx
│   ├── profile.tsx
│   ├── appearance.tsx
│   ├── privacy.tsx
│   ├── notifications.tsx
│   ├── content.tsx
│   ├── billing.tsx
│   ├── Dialog.tsx
│   ├── DeleteAccountDialog.tsx
│   └── SessionManagement.tsx
├── messaging/
│   ├── ConversationList.tsx
│   ├── Conversation.tsx
│   ├── MessageList.tsx
│   ├── MessageInput.tsx
│   ├── DeviceManager.tsx
│   └── KeyManagement.tsx
├── marketplace/
│   ├── ListingCard.tsx
│   ├── ListingForm.tsx
│   ├── OrderManagement.tsx
│   ├── CommissionCard.tsx
│   ├── CommissionForm.tsx
│   └── TagSelector.tsx
├── premium/
│   └── PremiumFeature.tsx
├── mod/
│   └── ModerationMenu.tsx
├── header.tsx
├── footer.tsx
├── container.tsx
├── Center.tsx
├── CloudUpload.tsx
├── sortable.tsx
├── theme-toggle.tsx
├── icons/
│   ├── IconProps.ts
│   ├── Icons.ts
│   └── assets/ (all icon components)
└── ui/ (shadcn generated components)
    ├── button.tsx
    ├── badge.tsx
    ├── skeleton.tsx
    ├── avatar.tsx
    ├── dialog.tsx
    ├── dropdown-menu.tsx
    ├── textarea.tsx
    ├── bento-grid.tsx
    ├── user-avatar.tsx
    ├── media-player.tsx
    ├── kibo-ui/
    │   ├── image-crop/
    │   ├── image-zoom/
    │   └── reel/
    └── typography/ (all typography components)

hooks/
├── useInfiniteFeed.ts
├── useImpression.ts          ← fires once per viewer_key per post per session window
├── useIntersection.ts
├── useOptimisticCounters.ts  ← optional `useOptimistic` helper for local counters
├── useBento.ts               ← bento grid layout
├── useContainerWidth.ts      ← container width tracking
├── useManualImpression.ts    ← manual impression tracking
├── useUser.ts                ← user profiles and follow stats
├── useUI.ts                  ← UI utilities
├── useRabbitHoles.ts         ← rabbit holes management
├── useRabbitHoleFeed.ts      ← rabbit hole specific feed
├── usePost.ts                ← post actions
├── useLikeAction.ts          ← like functionality
├── useFollowAction.ts        ← follow functionality
├── useFeed.ts                ← main feed hook
├── useThumbnailSelector.ts   ← thumbnail selection and cropping
├── useMediaPreview.ts        ← media preview and processing
├── useCropEditor.ts          ← crop editor functionality
├── useFormValidation.ts      ← form validation with Zod
├── useDebouncedValidation.ts ← debounced input validation
├── useServerValidation.ts    ← server-side validation helpers
├── useInviteKeys.ts          ← invite key management
├── useKeyModeration.ts       ← key moderation and deactivation
├── useKeyHistory.ts          ← key usage history tracking
├── useUrlSanitization.ts     ← URL sanitization for rabbit holes
├── useRabbitHoleValidation.ts ← rabbit hole validation and uniqueness
├── useUrlUniqueness.ts       ← URL uniqueness checking
├── useRabbitHoleForm.ts      ← rabbit hole form with auto-sanitization
├── useFormState.ts           ← form state management
├── useFormValidation.ts      ← form validation with Zod
├── useE2EE.ts               ← E2EE messaging functionality
├── useDevices.ts            ← device management for E2EE
├── useConversations.ts      ← conversation management
├── useMessages.ts           ← message handling and encryption
├── useMarketplace.ts        ← marketplace functionality
├── useListings.ts           ← artwork listings management
├── useCommissions.ts        ← commission system
├── useOrders.ts             ← order management
├── usePrivacy.ts            ← privacy and blocking functionality
├── useNotifications.ts      ← notification management
└── useModeration.ts         ← content moderation tools

lib/
├── supabase/
│   ├── client.ts             ← browser client
│   └── server.ts             ← server client (SSR cookies) using `@supabase/ssr`
├── drizzle.ts                ← drizzle init (types only if using supabase-js at runtime)
├── images.ts                 ← helpers for aspect-ratio, grid bucketing
├── cookies.ts                ← universal viewer_key (anon UUID in localStorage + cookies)
├── bento.ts                  ← bento grid utilities
├── publicUrl.ts              ← public URL helpers
├── external-server.ts        ← external backend server integration
├── storage.ts                ← S3 storage helpers via external server
├── validation.ts             ← Zod validation utilities and helpers
├── form-utils.ts             ← form handling utilities
├── url-utils.ts              ← URL sanitization and validation utilities
├── auth.ts                   ← Supabase SSR client and user context helpers
├── permissions.ts            ← role-based access control helpers
├── rls.ts                    ← Row Level Security policy helpers
├── rabbit-hole-utils.ts      ← rabbit hole specific utilities
├── form-state-utils.ts       ← form state management utilities
├── validation-utils.ts       ← validation utilities
├── url-sanitization.ts       ← URL sanitization utilities
├── form-validation.ts        ← form validation utilities
├── rabbit-hole-validation.ts ← rabbit hole validation utilities
└── utils.ts                  ← general utilities

types/
├── db.ts                     ← TS types for tables we use
├── post.ts
├── comment.ts
├── rabbit-hole.ts
├── user.ts
├── external-server.ts        ← types for external server API
├── storage.ts                ← types for S3 and file operations
├── thumbnail.ts              ← types for thumbnail selection and cropping
├── media.ts                  ← types for media processing
├── invite.ts                 ← types for invite key system
├── moderation.ts             ← types for key moderation
├── url.ts                    ← types for URL sanitization
├── rabbit-hole.ts            ← types for rabbit hole management
├── form.ts                   ← types for form management
├── messaging.ts              ← types for E2EE messaging
├── marketplace.ts            ← types for marketplace and commissions
├── privacy.ts                ← types for privacy and blocking
├── moderation.ts             ← types for content moderation
└── index.ts

schemas/                      ← **Zod v4 validation schemas**
├── auth.ts                   ← authentication schemas
├── post.ts                   ← post creation and editing schemas
├── user.ts                   ← user profile and settings schemas
├── rabbit-hole.ts            ← rabbit hole management schemas
├── media.ts                  ← file upload and thumbnail schemas
├── comment.ts                ← comment creation and editing schemas
├── api.ts                    ← API request/response schemas
├── invite.ts                 ← invite key schemas
├── moderation.ts             ← key moderation schemas
├── url.ts                    ← URL sanitization schemas
├── rabbit-hole.ts            ← rabbit hole management schemas
├── form.ts                   ← form management schemas
├── messaging.ts              ← E2EE messaging schemas
├── marketplace.ts            ← marketplace and commission schemas
├── privacy.ts                ← privacy and blocking schemas
├── moderation.ts             ← content moderation schemas
├── common.ts                 ← shared validation utilities
└── index.ts                  ← export all schemas

providers/
├── AuthProvider.tsx          ← (use Supabase client, session listener)
├── QueryProvider.tsx         ← React Query with hydration + devtools toggled by env
└── ThemeProvider.tsx

db/
├── schema/
│   └── rabbit_hole.ts        ← Drizzle schema for rabbit_hole database
└── migrations/               ← empty placeholder; we're not running the SQL in this project

actions/                      ← **Server Actions** for mutations (all use Supabase SSR)
├── auth.ts                   ← authentication actions (login, register, logout)
├── posts.ts                  ← post mutations (create, update, delete)
├── follow.ts                 ← follow/unfollow actions
├── profile.ts                ← profile updates
├── feeds.ts                  ← feed management (formerly rabbit-holes)
├── storage.ts                ← file upload actions
├── thumbnail.ts              ← thumbnail generation and cropping
├── media.ts                  ← media processing actions
├── invite.ts                 ← invite key management and auto-generation
├── roles.ts                  ← role management actions
├── url.ts                    ← URL sanitization and validation actions
├── admin.ts                  ← admin actions
├── notifications.ts          ← notification management
├── messages.ts               ← E2EE messaging actions
├── marketplace.ts            ← marketplace and commission actions
├── privacy.ts                ← privacy and blocking actions
├── moderation.ts             ← content moderation actions
└── rls.ts                    ← RLS policy management actions

queries/                      ← server data loaders (RSC) and client fetchers for React Query
├── getFeedPage.ts            ← cursor-based pagination (created_at DESC, id DESC)
├── getPostById.ts
├── getCommentsPage.ts
├── getRabbitHoles.ts
├── getRabbitHoleByUrl.ts
├── getUserProfile.ts
├── getFollowStats.ts
├── validateRabbitHoleUrl.ts
└── sanitizeRabbitHoleUrl.ts

styles/                       ← Tailwind v4 config artifacts if needed
└── globals.css

middleware.ts                 ← optional: gate some routes, set viewer cookie, etc.
```

## Key Features to Implement

### 1. Main Feed (`/`)
- Masonry/bento grid layout with responsive columns
- Infinite scroll with intersection observer
- Post cards with images, text, and social actions
- Real-time impression tracking
- Optimistic UI for likes, bookmarks, reposts

### 2. Post Details (`/post/[id]`)
- Full-size media display
- Comments with infinite scroll
- Social actions (like, bookmark, repost, comment)
- View statistics and impression tracking
- Moderation tools for post owners

### 3. Rabbit Holes (Communities)
- Browse all rabbit holes (`/rabbit-holes`)
- Individual rabbit hole pages (`/rabbit-hole/[url]`)
- Create new rabbit holes (`/create-rabbit-hole`)
- Join/leave rabbit holes
- Rabbit hole-specific feeds
- Rabbit hole management (edit, delete, moderation)

### 4. User Profiles (`/user/[username]`)
- User profile with stats
- Follow/unfollow functionality
- User's posts feed
- Profile customization (avatar, cover, bio)
- Premium features and badges

### 5. Following Feed (`/following`)
- Posts only from followed users
- Real-time updates
- Follow suggestions

### 6. Explore (`/explore`)
- Discover new content and rabbit holes
- Trending posts and communities
- Search functionality

### 7. Settings (`/settings`)
- Profile settings
- Privacy settings
- Notification preferences
- Billing and subscription management
- Account deletion

### 8. Premium Features (`/golden-carrot`)
- Premium subscription management
- Exclusive features
- Billing integration with Stripe

### 9. Authentication
- Email/password sign up/in
- OAuth providers (placeholder)
- Email confirmation
- Password reset
- Session management

### 10. Thumbnail Selection & Crop Editor
- **Custom Thumbnail Generation**:
  - Extract thumbnail from first uploaded image/video
  - Maintain aspect ratio of original media
  - Interactive crop editor with drag/resize handles
  - Real-time preview of cropped thumbnail
- **Video Thumbnail Selection**:
  - Frame extraction from video at specific timestamp
  - Timeline scrubber for frame selection
  - Multiple thumbnail options to choose from
- **Crop Editor Features**:
  - Drag to move crop area
  - Resize handles on crop rectangle
  - Aspect ratio locking
  - Zoom in/out for precise selection
  - Reset to original/auto-crop
- **API Integration**:
  - `POST /api/thumbnail/generate` - generate initial thumbnails
  - `POST /api/thumbnail/crop` - apply custom crop selection
  - `GET /api/thumbnail/preview` - preview cropped result

### 11. E2EE Direct Messages
- **End-to-End Encryption**: Zero-knowledge messaging with perfect forward secrecy
- **Multi-Device Support**: Each device has its own key pair
- **Key Management**: X25519 encryption keys, Ed25519 signing keys
- **Session Initiation**: One-time prekeys for secure session establishment
- **Blind Search**: Search encrypted messages without exposing content
- **Key Rotation**: Identity keys can be rotated for security
- **Conversation Types**: Direct messages, group chats, commission discussions

### 12. Marketplace & Commissions
- **Artwork Listings**: Digital and physical artwork for sale
- **Tag System**: Shared taxonomy for content categorization (style, medium, topic, pricing)
- **Inventory Management**: Track stock for physical items
- **License Management**: Different license types for digital content
- **Commission System**: Complete workflow from request to delivery
- **Milestone Tracking**: Project progress with payment milestones
- **Order Management**: Complete e-commerce functionality with Stripe integration
- **Digital Deliveries**: Secure file delivery with licensing and expiration

### 13. Privacy & Moderation
- **User Blocking**: Block users to prevent interaction
- **Private Accounts**: Make accounts private for restricted access
- **Notification Preferences**: Granular control over notification types
- **User Settings**: Comprehensive privacy and notification controls
- **Content Moderation**: Soft delete for comments, hard delete for posts
- **Suspension System**: Temporary and permanent user suspensions

## Example Zod Schemas
```typescript
// schemas/auth.ts
export const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  displayName: z.string().min(2).max(50),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  accountType: z.enum(['artist', 'client']),
  inviteKey: z.string().optional(),
}).refine((data) => {
  // Artists require invite key, clients don't
  if (data.accountType === 'artist' && !data.inviteKey) {
    return false;
  }
  return true;
}, {
  message: "Artist accounts require an invite key",
  path: ["inviteKey"]
});

// schemas/user.ts
export const profileUpdateSchema = z.object({
  displayName: z.string().min(2).max(50),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional(),
  coverUrl: z.string().url().optional(),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

// schemas/post.ts
export const createPostSchema = z.object({
  content: z.string().min(1).max(2000),
  images: z.array(z.string().url()).max(10),
  rabbitHoleId: z.string().uuid().optional(),
  isPublic: z.boolean().default(true),
});

// schemas/rabbit-hole.ts
export const createRabbitHoleSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  url: z.string().regex(/^[a-z0-9-]+$/).min(1), // Required and unique
  isPublic: z.boolean().default(true),
  rules: z.array(z.string()).optional(),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const sanitizeUrlSchema = z.object({
  name: z.string().min(1).max(100),
}).transform((data) => {
  // Auto-sanitize name to generate valid URL
  const sanitized = data.name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove invalid characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens

  return {
    name: data.name,
    url: sanitized || 'untitled'
  };
});

// schemas/invite.ts
export const createInviteKeySchema = z.object({
  accountType: z.enum(['artist', 'client']),
  isActive: z.boolean().default(true),
});

export const useInviteKeySchema = z.object({
  inviteKey: z.string().min(1),
  accountType: z.enum(['artist', 'client']),
});

export const inviteKeyInfoSchema = z.object({
  id: z.string().uuid(),
  key: z.string(),
  accountType: z.enum(['artist', 'client']),
  createdBy: z.string().uuid(),
  usedBy: z.string().uuid().optional(),
  usedAt: z.date().optional(),
  isActive: z.boolean(),
  createdAt: z.date(),
});

// schemas/media.ts
export const fileUploadSchema = z.object({
  file: z.instanceof(File),
  type: z.enum(['image', 'video']),
  maxSize: z.number().default(10 * 1024 * 1024), // 10MB
  allowedTypes: z.array(z.string()).default(['image/jpeg', 'image/png', 'video/mp4']),
});

// schemas/thumbnail.ts
export const thumbnailCropSchema = z.object({
  x: z.number().min(0),
  y: z.number().min(0),
  width: z.number().min(1),
  height: z.number().min(1),
  aspectRatio: z.number().positive().optional(),
});

// schemas/moderation.ts
export const deactivateKeySchema = z.object({
  keyId: z.string().uuid(),
  reason: z.string().min(1).max(500),
  isPermanent: z.boolean().default(false),
});

export const keyModerationActionSchema = z.object({
  action: z.enum(['deactivate', 'reactivate', 'view_history']),
  keyId: z.string().uuid(),
  reason: z.string().optional(),
});

// schemas/url.ts
export const urlValidationSchema = z.object({
  url: z.string().regex(/^[a-z0-9-]+$/, 'URL must contain only lowercase letters, numbers, and hyphens'),
});

export const urlSanitizationSchema = z.object({
  name: z.string().min(1).max(100),
}).transform((data) => {
  const sanitized = data.name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    name: data.name,
    url: sanitized || 'untitled'
  };
});

export const urlUniquenessSchema = z.object({
  url: z.string().regex(/^[a-z0-9-]+$/),
  excludeId: z.string().uuid().optional(),
});

export const rabbitHoleFormSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  url: z.string().regex(/^[a-z0-9-]+$/).min(1),
  isPublic: z.boolean().default(true),
  rules: z.array(z.string()).optional(),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const rabbitHoleValidationSchema = z.object({
  name: z.string().min(1).max(100),
  url: z.string().regex(/^[a-z0-9-]+$/).min(1),
  description: z.string().max(500).optional(),
});

export const rabbitHoleUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  url: z.string().regex(/^[a-z0-9-]+$/).min(1).optional(),
  isPublic: z.boolean().optional(),
  rules: z.array(z.string()).optional(),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const rabbitHoleSearchSchema = z.object({
  query: z.string().min(1).max(100),
  limit: z.number().min(1).max(50).default(10),
  offset: z.number().min(0).default(0),
});

// schemas/form.ts
export const formFieldSchema = z.object({
  value: z.string(),
  error: z.string().optional(),
  isValid: z.boolean(),
  isTouched: z.boolean(),
  isDirty: z.boolean(),
});

export const formStateSchema = z.object({
  fields: z.record(z.string(), formFieldSchema),
  isValid: z.boolean(),
  isSubmitting: z.boolean(),
  isDirty: z.boolean(),
  errors: z.record(z.string(), z.string()),
});

export const formValidationSchema = z.object({
  isValid: z.boolean(),
  errors: z.record(z.string(), z.string()),
  suggestions: z.record(z.string(), z.array(z.string())).optional(),
});

// types/url.ts
export interface UrlSanitizationResult {
  name: string;
  url: string;
}

export interface UrlValidationResult {
  isValid: boolean;
  isUnique: boolean;
  suggestions?: string[];
}

export interface UrlUniquenessCheck {
  url: string;
  excludeId?: string;
}

export interface RabbitHoleFormData {
  name: string;
  description?: string;
  url: string;
  isPublic: boolean;
  rules?: string[];
  accentColor?: string;
}

export interface RabbitHoleValidationResult {
  isValid: boolean;
  errors: {
    name?: string;
    url?: string;
    description?: string;
  };
  suggestions?: {
    url?: string[];
  };
}

export interface RabbitHoleUrlCheck {
  url: string;
  isAvailable: boolean;
  suggestions?: string[];
}

export interface RabbitHoleSanitization {
  originalName: string;
  sanitizedUrl: string;
  isValid: boolean;
}

export interface RabbitHoleSearchResult {
  id: string;
  name: string;
  url: string;
  description?: string;
  memberCount: number;
  postCount: number;
  isPublic: boolean;
  accentColor?: string;
}

export interface RabbitHoleFormState {
  name: string;
  description: string;
  url: string;
  isPublic: boolean;
  rules: string[];
  accentColor: string;
  isValid: boolean;
  errors: Record<string, string>;
}

// types/form.ts
export interface FormFieldState {
  value: string;
  error?: string;
  isValid: boolean;
  isTouched: boolean;
  isDirty: boolean;
}

export interface FormState {
  fields: Record<string, FormFieldState>;
  isValid: boolean;
  isSubmitting: boolean;
  isDirty: boolean;
  errors: Record<string, string>;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  suggestions?: Record<string, string[]>;
}

// schemas/common.ts
export const accountTypeSchema = z.enum(['artist', 'client']);
export const roleSchema = z.enum(['guest', 'member', 'admin', 'owner']);
export const rabbitHoleRoleSchema = z.enum(['member', 'moderator', 'admin', 'owner']);
```

### 14. API Endpoints
- **RESTful API** for all CRUD operations
- **Optimized endpoints** for performance
- **Rate limiting and security** on all endpoints
- **Webhook handlers** for external services
- **E2EE Messaging APIs**:
  - Key management and device registration
  - Message encryption/decryption
  - Conversation management
  - Blind search functionality
- **Marketplace APIs**:
  - Artwork listings and management
  - Order processing and fulfillment
  - Commission request workflow
  - Digital delivery management
- **Privacy APIs**:
  - User blocking and unblocking
  - Notification preferences
  - Privacy settings management
  - Content moderation tools

## Database Schema (rabbit_hole)

The complete database schema is provided in `DATABASE_SCHEMA.md` for reference. Key features include:

### Core Tables
- **`users`** - User profiles with dual account system (artist/client), role-based access, privacy controls
- **`feeds`** - Communities (formerly rabbit_holes) with unique URLs, flexible names, auto-sanitization
- **`posts`** - Social media posts with hard delete, feed assignment, rich media support
- **`invite_keys`** - Registration invite system for artists with automatic bi-weekly generation

### Social Features
- **`likes`**, **`reposts`**, **`bookmarks`** - Post interactions with cascade delete
- **`comments`** - Post comments with soft delete for moderation
- **`follows`** - User following relationships
- **`feed_members`** - Community membership with roles (member, moderator, admin, owner)

### Privacy & Security
- **`blocked_users`** - User blocking system
- **`user_settings`** - Granular notification preferences and privacy controls
- **`notifications`** - Comprehensive notification system with multiple types
- **`suspended_users`** - User suspension and moderation

### E2EE Messaging System
- **`e2ee_user_keys`** - User identity keys (X25519, Ed25519)
- **`e2ee_devices`** - Multi-device E2EE support
- **`e2ee_prekeys`** - One-time prekeys for session initiation
- **`conversations`** - Chat conversations (DM, group, commission)
- **`conversation_participants`** - Chat members with roles
- **`messages`** - E2EE messages (ciphertext only)
- **`message_envelopes`** - Per-recipient key envelopes
- **`messages_blind_index`** - Blind search indexes for encrypted content

### Marketplace & Commissions
- **`tags`** - Shared taxonomy system (style, medium, topic, pricing)
- **`listings`** - Artwork for sale (digital/physical)
- **`listing_tags`** - Listing tag associations
- **`orders`** - Purchase orders with Stripe integration
- **`order_items`** - Order line items
- **`digital_deliveries`** - Digital file deliveries with licensing
- **`commission_listings`** - Artist commission offers
- **`commission_requests`** - Client commission requests
- **`commission_quotes`** - Artist quotes and pricing
- **`commission_milestones`** - Project milestones with payments

### Analytics & Statistics
- **`post_impressions`** - Post view tracking with generated viewer_key
- **`posts_stats`** - Post statistics (views, unique viewers)
- **`feed_stats`** - Feed statistics (members, posts, likes)

### Key Design Decisions
- **Hard Delete**: Posts are permanently removed (no soft delete)
- **Soft Delete**: Comments use soft delete for moderation
- **CASCADE Deletes**: All post-related data automatically cleaned up
- **Case-Insensitive Usernames**: `citext` type for unique usernames
- **Generated Columns**: `viewer_key` automatically computed
- **RLS Ready**: All tables prepared for Row Level Security
- **E2EE Security**: Zero-knowledge messaging with perfect forward secrecy
- **Marketplace**: Complete e-commerce with digital/physical support
- **Commission System**: Full workflow from request to delivery

Use this schema to generate Drizzle schema types in `db/schema/rabbit_hole.ts`.

## Root Layout (Use Exactly This)

```tsx
// Use the provided RootLayout and only add QueryProvider (and Supabase SSR glue)
// Keep everything else intact
```

## Performance Requirements
- **Core Web Vitals**:
  - First Contentful Paint < 1.5s
  - Largest Contentful Paint < 2.5s
  - Cumulative Layout Shift < 0.1
  - First Input Delay < 100ms
  - Time to Interactive < 3s
- **API Performance**:
  - All API endpoints < 200ms response time
  - Database queries < 100ms average
  - Cache hit ratio > 80%
  - Bundle size < 250KB gzipped
- **External Server Performance**:
  - Image processing < 2s for typical uploads
  - Video processing < 10s for short clips
  - S3 upload/download < 1s for small files
  - CDN cache hit ratio > 90%
- **Thumbnail Processing**:
  - Thumbnail generation < 1s for images
  - Video frame extraction < 3s
  - Crop processing < 500ms
  - Preview generation < 200ms
- **E2EE Messaging**:
  - Key generation < 100ms
  - Message encryption < 50ms
  - Device registration < 200ms
  - Conversation loading < 300ms
- **Marketplace**:
  - Listing creation < 500ms
  - Order processing < 1s
  - Commission workflow < 2s
  - Digital delivery < 500ms
- **User Experience**:
  - Instant visual feedback for all interactions
  - Smooth infinite scroll with no jank
  - Optimistic UI updates for all mutations
  - Progressive loading with meaningful skeletons
  - Intuitive thumbnail selection with visual feedback
  - Smooth crop editor interactions with touch/mouse support
  - Real-time preview updates during cropping

## Security Requirements
- **Row Level Security (RLS) enabled on all tables** (primary security layer)
- **Supabase SSR client for all server actions** (no manual JWT parsing)
- **HttpOnly cookies for token storage** (no client-side access)
- **Atomic SQL operations** to prevent TOCTOU race conditions
- CSRF protection on all mutations
- Rate limiting on API endpoints
- **Input Validation**: Zod schemas for all client and server inputs
- **Data Sanitization**: Automatic sanitization through Zod transforms
- **File Upload Security**:
  - File type validation with Zod
  - File size limits and dimension checks
  - Malware scanning integration
- **XSS Protection**: Input sanitization and output encoding
- **SQL Injection Prevention**: Parameterized queries and input validation
- **Rate Limiting**: Per-user and per-endpoint rate limits
- **Authentication**: JWT token validation with Zod schemas
- **Invite Key Moderation**:
  - Track key source for accountability
  - Deactivate keys used for rule violations
  - Permanent key tracking (no expiration)
  - Admin oversight of key usage
- **E2EE Security**:
  - Zero-knowledge messaging (server never sees plaintext)
  - Perfect forward secrecy with prekeys
  - Multi-device key management
  - Key rotation and revocation
  - Blind search without content exposure
- **Marketplace Security**:
  - Secure payment processing with Stripe
  - Digital file encryption and secure delivery
  - License management and enforcement
  - Order fraud prevention
  - Commission escrow and milestone payments

## Accessibility Requirements
- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support
- Focus management
- ARIA labels and descriptions

## Testing Requirements
- Unit tests for all hooks and utilities
- Integration tests for API endpoints
- E2E tests for critical user flows
- Performance testing
- Accessibility testing

## Deployment Requirements
- Vercel deployment ready
- Environment variable configuration:
  - `EXTERNAL_SERVER_URL` - URL of the backend server with ffmpeg
  - `EXTERNAL_SERVER_API_KEY` - API key for external server authentication
  - `S3_BUCKET_NAME` - S3 bucket name for file storage
  - `S3_REGION` - AWS region for S3
  - `CDN_URL` - CDN URL for optimized images
  - `STRIPE_SECRET_KEY` - Stripe secret key for payments
  - `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret for verification
  - `E2EE_MASTER_KEY` - Master key for E2EE key derivation
  - `ENCRYPTION_SALT` - Salt for encryption key generation
- Database migration strategy
- CDN configuration for static assets and processed images
- Monitoring and logging setup
- Error tracking and reporting
- External server health checks and fallback strategies

## Development Requirements
- TypeScript strict mode
- **Biome.js** for linting and formatting (replaces ESLint and Prettier)
- Husky pre-commit hooks
- Conventional commits
- Comprehensive documentation
- **RLS-First Development**: All server actions must use Supabase SSR client
- **Security-First Development**: RLS policies enforce permissions at database level
- **Performance-First Development**:
  - Code splitting and lazy loading by default
  - Bundle size monitoring and optimization
  - Performance budgets and alerts
  - Memory leak detection
  - Render performance profiling
  - Database query optimization
  - Cache strategy implementation
  - Image optimization pipeline
- **Validation-First Development**:
  - All forms use Zod schemas for validation
  - Server Actions validate input with Zod
  - Type safety through Zod schema inference
  - Consistent error handling and messaging
  - Real-time validation feedback
  - File upload validation with proper error states
- **Security-First Development**:
  - E2EE implementation with zero-knowledge principles
  - Secure key management and rotation
  - Payment security with Stripe best practices
  - Content moderation and user safety
  - Privacy controls and data protection
  - Audit trails and compliance
- **Code Quality Development**:
  - Biome.js for fast linting and formatting
  - Consistent code style across the project
  - Automatic import organization
  - TypeScript strict mode enforcement
  - Performance-optimized tooling
  - **STRICT Biome.js Rules**:
    - **NEVER use `any` type** - always use proper TypeScript types
    - **NEVER use non-null assertion (`!`)** - use proper null checks instead
    - **NEVER use `any` in function parameters** - use proper type definitions
    - **NEVER use `any` in object properties** - use Record<string, unknown> or specific types
    - **NEVER use `any` in error handling** - use proper error types
    - **NEVER use `any` in API responses** - use proper response types
    - **NEVER use `any` in event handlers** - use proper event types
    - **NEVER use `any` in generic types** - use proper generic constraints
    - **NEVER use `any` in array types** - use proper array element types
    - **NEVER use `any` in return types** - use proper return type definitions

Generate the complete application with all the above requirements, ensuring production-ready code with proper error handling, loading states, and user experience optimizations.

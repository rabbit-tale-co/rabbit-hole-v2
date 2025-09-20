import { boolean, bigint, char, integer, jsonb, pgSchema, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const rabbitHoleSchema = pgSchema("rabbit_hole");

// Enums
export const accountTypeEnum = rabbitHoleSchema.enum("account_type", ["artist", "client"]);
export const roleEnum = rabbitHoleSchema.enum("role", ["guest", "member", "admin", "owner"]);
export const feedRoleEnum = rabbitHoleSchema.enum("feed_role", ["member", "moderator", "admin", "owner"]);
export const notificationTypeEnum = rabbitHoleSchema.enum("notification_type", [
	"like", "follow", "reply", "mention", "quote", "repost",
	"activity", "repost_like", "repost_repost"
]);
export const conversationTypeEnum = rabbitHoleSchema.enum("conversation_type", ["dm", "group", "commission"]);
export const listingKindEnum = rabbitHoleSchema.enum("listing_kind", ["digital", "physical"]);
export const listingStatusEnum = rabbitHoleSchema.enum("listing_status", ["draft", "published", "paused", "sold"]);
export const orderStatusEnum = rabbitHoleSchema.enum("order_status", [
	"created", "payment_pending", "paid", "processing",
	"delivered", "completed", "canceled", "refunded"
]);
export const commissionStatusEnum = rabbitHoleSchema.enum("commission_status", [
	"pending", "quoted", "accepted", "in_progress",
	"delivered", "completed", "canceled"
]);
export const milestoneStatusEnum = rabbitHoleSchema.enum("milestone_status", [
	"pending", "paid", "delivered", "approved", "rejected"
]);

// Core Tables
export const users = rabbitHoleSchema.table("users", {
	userId: uuid("user_id").primaryKey().notNull(),
	username: text("username").notNull().unique(),
	displayName: text("display_name").notNull(),
	accountType: accountTypeEnum("account_type").notNull(),
	role: roleEnum("role").notNull(),
	isPremium: boolean("is_premium").notNull().default(false),
	isPrivate: boolean("is_private").notNull().default(false),
	avatarUrl: text("avatar_url"),
	coverUrl: text("cover_url"),
	accentColor: text("accent_color"),
	bio: text("bio"),
	stripeCustomerId: text("stripe_customer_id").unique(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const inviteKeys = rabbitHoleSchema.table("invite_keys", {
	id: uuid("id").primaryKey().defaultRandom(),
	key: text("key").notNull().unique(),
	accountType: accountTypeEnum("account_type").notNull(),
	createdBy: uuid("created_by").notNull(),
	usedBy: uuid("used_by"),
	usedAt: timestamp("used_at", { withTimezone: true }),
	isActive: boolean("is_active").notNull().default(true),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const feeds = rabbitHoleSchema.table("feeds", {
	id: uuid("id").primaryKey().defaultRandom(),
	name: text("name").notNull(),
	description: text("description"),
	avatarUrl: text("avatar_url"),
	coverUrl: text("cover_url"),
	ownerId: uuid("owner_id").notNull(),
	url: text("url").notNull().unique(),
	isPublic: boolean("is_public").notNull().default(true),
	memberCount: integer("member_count").notNull().default(0),
	postCount: integer("post_count").notNull().default(0),
	likeCount: integer("like_count").notNull().default(0),
	accentColor: text("accent_color"),
	rules: jsonb("rules"),
	createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const posts = rabbitHoleSchema.table("posts", {
	id: uuid("id").primaryKey().defaultRandom(),
	authorId: uuid("author_id").notNull(),
	text: text("text"),
	images: jsonb("images").notNull().default("[]"),
	likeCount: integer("like_count").notNull().default(0),
	repostCount: integer("repost_count").notNull().default(0),
	commentCount: integer("comment_count").notNull().default(0),
	bookmarkCount: integer("bookmark_count").notNull().default(0),
	feedId: uuid("feed_id"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Social Interaction Tables
export const likes = rabbitHoleSchema.table("likes", {
	postId: uuid("post_id").notNull(),
	userId: uuid("user_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
	pk: { columns: [table.userId, table.postId] },
}));

export const reposts = rabbitHoleSchema.table("reposts", {
	postId: uuid("post_id").notNull(),
	userId: uuid("user_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
	pk: { columns: [table.postId, table.userId] },
}));

export const bookmarks = rabbitHoleSchema.table("bookmarks", {
	postId: uuid("post_id").notNull(),
	userId: uuid("user_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
	pk: { columns: [table.userId, table.postId] },
}));

export const comments = rabbitHoleSchema.table("comments", {
	id: uuid("id").primaryKey().defaultRandom(),
	postId: uuid("post_id").notNull(),
	authorId: uuid("author_id").notNull(),
	text: text("text").notNull(),
	isDeleted: boolean("is_deleted").notNull().default(false),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const follows = rabbitHoleSchema.table("follows", {
	followerId: uuid("follower_id").notNull(),
	followingId: uuid("following_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
	pk: { columns: [table.followingId, table.followerId] },
}));

// Community Management
export const feedMembers = rabbitHoleSchema.table("feed_members", {
	id: uuid("id").primaryKey().defaultRandom(),
	feedId: uuid("feed_id").notNull(),
	userId: uuid("user_id").notNull(),
	role: feedRoleEnum("role").notNull(),
	joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
	isLiked: boolean("is_liked").notNull().default(false),
	likedAt: timestamp("liked_at", { withTimezone: true }),
}, (table) => ({
	unique: { columns: [table.feedId, table.userId] },
}));

// Privacy & Blocking
export const blockedUsers = rabbitHoleSchema.table("blocked_users", {
	blockerId: uuid("blocker_id").notNull(),
	blockedId: uuid("blocked_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	reason: text("reason"),
}, (table) => ({
	pk: { columns: [table.blockerId, table.blockedId] },
}));

// User Settings & Notifications
export const userSettings = rabbitHoleSchema.table("user_settings", {
	userId: uuid("user_id").primaryKey().notNull(),
	likesNotifications: text("likes_notifications").notNull().default("everyone"),
	followsNotifications: text("follows_notifications").notNull().default("everyone"),
	repliesNotifications: text("replies_notifications").notNull().default("everyone"),
	mentionsNotifications: text("mentions_notifications").notNull().default("everyone"),
	quotesNotifications: text("quotes_notifications").notNull().default("everyone"),
	repostsNotifications: text("reposts_notifications").notNull().default("everyone"),
	activityNotifications: text("activity_notifications").notNull().default("everyone"),
	repostLikesNotifications: text("repost_likes_notifications").notNull().default("everyone"),
	repostRepostsNotifications: text("repost_reposts_notifications").notNull().default("everyone"),
	pushNotifications: boolean("push_notifications").notNull().default(true),
	emailNotifications: boolean("email_notifications").notNull().default(true),
	showOnlineStatus: boolean("show_online_status").notNull().default(true),
	allowDirectMessages: text("allow_direct_messages").notNull().default("everyone"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notifications = rabbitHoleSchema.table("notifications", {
	id: uuid("id").primaryKey().defaultRandom(),
	userId: uuid("user_id").notNull(),
	type: notificationTypeEnum("type").notNull(),
	actorId: uuid("actor_id").notNull(),
	postId: uuid("post_id"),
	commentId: uuid("comment_id"),
	feedId: uuid("feed_id"),
	isRead: boolean("is_read").notNull().default(false),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	readAt: timestamp("read_at", { withTimezone: true }),
});

// Analytics & Statistics
export const postImpressions = rabbitHoleSchema.table("post_impressions", {
	id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
	postId: uuid("post_id").notNull(),
	viewerId: uuid("viewer_id"),
	anonKey: uuid("anon_key"),
	viewerKey: uuid("viewer_key").generatedAlwaysAs("COALESCE(viewer_id, anon_key)"),
	seenAt: timestamp("seen_at", { withTimezone: true }).notNull().defaultNow(),
});

export const postsStats = rabbitHoleSchema.table("posts_stats", {
	postId: uuid("post_id").primaryKey().notNull(),
	viewsTotal: bigint("views_total", { mode: "number" }).notNull().default(0),
	uniqueViewers: bigint("unique_viewers", { mode: "number" }).notNull().default(0),
	lastViewAt: timestamp("last_view_at", { withTimezone: true }),
});

export const feedStats = rabbitHoleSchema.table("feed_stats", {
	feedId: uuid("feed_id").primaryKey().notNull(),
	memberCount: integer("member_count").notNull().default(0),
	postCount: integer("post_count").notNull().default(0),
	likeCount: integer("like_count").notNull().default(0),
	lastActivity: timestamp("last_activity", { withTimezone: true }),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// E2EE Messaging System
export const e2eeUserKeys = rabbitHoleSchema.table("e2ee_user_keys", {
	userId: uuid("user_id").primaryKey().notNull(),
	encPub: text("enc_pub").notNull(), // X25519 encryption key
	signPub: text("sign_pub").notNull(), // Ed25519 signing key
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	rotatedAt: timestamp("rotated_at", { withTimezone: true }),
});

export const e2eeDevices = rabbitHoleSchema.table("e2ee_devices", {
	id: uuid("id").primaryKey().defaultRandom(),
	userId: uuid("user_id").notNull(),
	deviceLabel: text("device_label"),
	encPub: text("enc_pub").notNull(),
	signPub: text("sign_pub").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
	revokedAt: timestamp("revoked_at", { withTimezone: true }),
}, (table) => ({
	unique: { columns: [table.userId, table.encPub] },
}));

export const e2eePrekeys = rabbitHoleSchema.table("e2ee_prekeys", {
	id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
	deviceId: uuid("device_id").notNull(),
	prekeyPub: text("prekey_pub").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	consumedAt: timestamp("consumed_at", { withTimezone: true }),
});

export const conversations = rabbitHoleSchema.table("conversations", {
	id: uuid("id").primaryKey().defaultRandom(),
	type: conversationTypeEnum("type").notNull(),
	createdBy: uuid("created_by").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const conversationParticipants = rabbitHoleSchema.table("conversation_participants", {
	conversationId: uuid("conversation_id").notNull(),
	userId: uuid("user_id").notNull(),
	role: text("role").notNull().default("member"),
	joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
	leftAt: timestamp("left_at", { withTimezone: true }),
	lastReadMessageId: bigint("last_read_message_id", { mode: "number" }),
}, (table) => ({
	pk: { columns: [table.conversationId, table.userId] },
}));

export const messages = rabbitHoleSchema.table("messages", {
	id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
	conversationId: uuid("conversation_id").notNull(),
	senderUserId: uuid("sender_user_id").notNull(),
	senderDeviceId: uuid("sender_device_id"),
	cipherAlgo: text("cipher_algo").notNull().default("xchacha20poly1305"),
	version: integer("version").notNull().default(1),
	nonce: text("nonce").notNull(),
	ciphertext: text("ciphertext").notNull(),
	authTag: text("auth_tag"),
	attachments: jsonb("attachments"),
	blindIndex: text("blind_index"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	editedAt: timestamp("edited_at", { withTimezone: true }),
	deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const messageEnvelopes = rabbitHoleSchema.table("message_envelopes", {
	messageId: bigint("message_id", { mode: "number" }).notNull(),
	recipientUserId: uuid("recipient_user_id").notNull(),
	keyEnc: text("key_enc").notNull(),
	algo: text("algo").notNull().default("x25519-sealed"),
}, (table) => ({
	pk: { columns: [table.messageId, table.recipientUserId] },
}));

export const messagesBlindIndex = rabbitHoleSchema.table("messages_blind_index", {
	messageId: bigint("message_id", { mode: "number" }).notNull(),
	indexName: text("index_name").notNull(),
	indexValue: text("index_value").notNull(),
}, (table) => ({
	pk: { columns: [table.messageId, table.indexName, table.indexValue] },
}));

// Marketplace & Commissions
export const tags = rabbitHoleSchema.table("tags", {
	id: uuid("id").primaryKey().defaultRandom(),
	kind: text("kind").notNull(),
	slug: text("slug").notNull().unique(),
	label: text("label").notNull(),
});

export const listings = rabbitHoleSchema.table("listings", {
	id: uuid("id").primaryKey().defaultRandom(),
	artistId: uuid("artist_id").notNull(),
	slug: text("slug").notNull(),
	title: text("title").notNull(),
	description: text("description"),
	media: jsonb("media").notNull().default("[]"),
	kind: listingKindEnum("kind").notNull(),
	status: listingStatusEnum("status").notNull().default("draft"),
	priceCents: integer("price_cents").notNull(),
	currency: char("currency", { length: 3 }).notNull().default("USD"),
	inventory: integer("inventory").notNull().default(0),
	license: text("license"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
	unique: { columns: [table.artistId, table.slug] },
}));

export const listingTags = rabbitHoleSchema.table("listing_tags", {
	listingId: uuid("listing_id").notNull(),
	tagId: uuid("tag_id").notNull(),
}, (table) => ({
	pk: { columns: [table.listingId, table.tagId] },
}));

export const orders = rabbitHoleSchema.table("orders", {
	id: uuid("id").primaryKey().defaultRandom(),
	buyerId: uuid("buyer_id").notNull(),
	sellerId: uuid("seller_id").notNull(),
	status: orderStatusEnum("status").notNull().default("created"),
	currency: char("currency", { length: 3 }).notNull(),
	subtotalCents: integer("subtotal_cents").notNull(),
	feesCents: integer("fees_cents").notNull().default(0),
	totalCents: integer("total_cents").notNull(),
	provider: text("provider").notNull().default("stripe"),
	providerPaymentIntent: text("provider_payment_intent"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = rabbitHoleSchema.table("order_items", {
	id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
	orderId: uuid("order_id").notNull(),
	listingId: uuid("listing_id").notNull(),
	title: text("title").notNull(),
	quantity: integer("quantity").notNull(),
	unitPriceCents: integer("unit_price_cents").notNull(),
	currency: char("currency", { length: 3 }).notNull(),
});

export const digitalDeliveries = rabbitHoleSchema.table("digital_deliveries", {
	id: uuid("id").primaryKey().defaultRandom(),
	orderItemId: bigint("order_item_id", { mode: "number" }).notNull(),
	fileUrl: text("file_url").notNull(),
	fileHash: text("file_hash"),
	license: text("license"),
	expiresAt: timestamp("expires_at", { withTimezone: true }),
	downloadLimit: integer("download_limit"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// Commission System
export const commissionListings = rabbitHoleSchema.table("commission_listings", {
	id: uuid("id").primaryKey().defaultRandom(),
	artistId: uuid("artist_id").notNull(),
	slug: text("slug").notNull(),
	title: text("title").notNull(),
	description: text("description"),
	basePriceCents: integer("base_price_cents"),
	priceMinCents: integer("price_min_cents"),
	priceMaxCents: integer("price_max_cents"),
	currency: char("currency", { length: 3 }).notNull().default("USD"),
	isOpen: boolean("is_open").notNull().default(true),
	slotsTotal: integer("slots_total"),
	slotsAvailable: integer("slots_available"),
	media: jsonb("media").notNull().default("[]"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
	unique: { columns: [table.artistId, table.slug] },
}));

export const commissionListingTags = rabbitHoleSchema.table("commission_listing_tags", {
	listingId: uuid("listing_id").notNull(),
	tagId: uuid("tag_id").notNull(),
}, (table) => ({
	pk: { columns: [table.listingId, table.tagId] },
}));

export const commissionRequests = rabbitHoleSchema.table("commission_requests", {
	id: uuid("id").primaryKey().defaultRandom(),
	listingId: uuid("listing_id"),
	clientId: uuid("client_id").notNull(),
	artistId: uuid("artist_id").notNull(),
	conversationId: uuid("conversation_id"),
	title: text("title"),
	brief: text("brief"),
	budgetCents: integer("budget_cents"),
	currency: char("currency", { length: 3 }).notNull().default("USD"),
	status: commissionStatusEnum("status").notNull().default("pending"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const commissionQuotes = rabbitHoleSchema.table("commission_quotes", {
	id: uuid("id").primaryKey().defaultRandom(),
	requestId: uuid("request_id").notNull(),
	artistId: uuid("artist_id").notNull(),
	amountCents: integer("amount_cents").notNull(),
	currency: char("currency", { length: 3 }).notNull().default("USD"),
	terms: text("terms"),
	expiresAt: timestamp("expires_at", { withTimezone: true }),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	acceptedAt: timestamp("accepted_at", { withTimezone: true }),
});

export const commissionMilestones = rabbitHoleSchema.table("commission_milestones", {
	id: uuid("id").primaryKey().defaultRandom(),
	requestId: uuid("request_id").notNull(),
	title: text("title").notNull(),
	amountCents: integer("amount_cents").notNull(),
	dueAt: timestamp("due_at", { withTimezone: true }),
	status: milestoneStatusEnum("status").notNull().default("pending"),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
	posts: many(posts),
	likes: many(likes),
	reposts: many(reposts),
	bookmarks: many(bookmarks),
	comments: many(comments),
	follows: many(follows),
	followers: many(follows),
	feedMembers: many(feedMembers),
	blockedUsers: many(blockedUsers),
	blockedBy: many(blockedUsers),
	notifications: many(notifications),
	userSettings: many(userSettings),
	listings: many(listings),
	orders: many(orders),
	commissionListings: many(commissionListings),
	commissionRequests: many(commissionRequests),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
	author: one(users, {
		fields: [posts.authorId],
		references: [users.userId],
	}),
	feed: one(feeds, {
		fields: [posts.feedId],
		references: [feeds.id],
	}),
	likes: many(likes),
	reposts: many(reposts),
	bookmarks: many(bookmarks),
	comments: many(comments),
	impressions: many(postImpressions),
	stats: many(postsStats),
}));

export const feedsRelations = relations(feeds, ({ one, many }) => ({
	owner: one(users, {
		fields: [feeds.ownerId],
		references: [users.userId],
	}),
	posts: many(posts),
	members: many(feedMembers),
	stats: many(feedStats),
}));

export const likesRelations = relations(likes, ({ one }) => ({
	post: one(posts, {
		fields: [likes.postId],
		references: [posts.id],
	}),
	user: one(users, {
		fields: [likes.userId],
		references: [users.userId],
	}),
}));

export const repostsRelations = relations(reposts, ({ one }) => ({
	post: one(posts, {
		fields: [reposts.postId],
		references: [posts.id],
	}),
	user: one(users, {
		fields: [reposts.userId],
		references: [users.userId],
	}),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
	post: one(posts, {
		fields: [bookmarks.postId],
		references: [posts.id],
	}),
	user: one(users, {
		fields: [bookmarks.userId],
		references: [users.userId],
	}),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
	post: one(posts, {
		fields: [comments.postId],
		references: [posts.id],
	}),
	author: one(users, {
		fields: [comments.authorId],
		references: [users.userId],
	}),
}));

export const followsRelations = relations(follows, ({ one }) => ({
	follower: one(users, {
		fields: [follows.followerId],
		references: [users.userId],
	}),
	following: one(users, {
		fields: [follows.followingId],
		references: [users.userId],
	}),
}));

export const feedMembersRelations = relations(feedMembers, ({ one }) => ({
	feed: one(feeds, {
		fields: [feedMembers.feedId],
		references: [feeds.id],
	}),
	user: one(users, {
		fields: [feedMembers.userId],
		references: [users.userId],
	}),
}));

export const blockedUsersRelations = relations(blockedUsers, ({ one }) => ({
	blocker: one(users, {
		fields: [blockedUsers.blockerId],
		references: [users.userId],
	}),
	blocked: one(users, {
		fields: [blockedUsers.blockedId],
		references: [users.userId],
	}),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
	user: one(users, {
		fields: [userSettings.userId],
		references: [users.userId],
	}),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
	user: one(users, {
		fields: [notifications.userId],
		references: [users.userId],
	}),
	actor: one(users, {
		fields: [notifications.actorId],
		references: [users.userId],
	}),
	post: one(posts, {
		fields: [notifications.postId],
		references: [posts.id],
	}),
	comment: one(comments, {
		fields: [notifications.commentId],
		references: [comments.id],
	}),
	feed: one(feeds, {
		fields: [notifications.feedId],
		references: [feeds.id],
	}),
}));

export const postImpressionsRelations = relations(postImpressions, ({ one }) => ({
	post: one(posts, {
		fields: [postImpressions.postId],
		references: [posts.id],
	}),
}));

export const postsStatsRelations = relations(postsStats, ({ one }) => ({
	post: one(posts, {
		fields: [postsStats.postId],
		references: [posts.id],
	}),
}));

export const feedStatsRelations = relations(feedStats, ({ one }) => ({
	feed: one(feeds, {
		fields: [feedStats.feedId],
		references: [feeds.id],
	}),
}));

// E2EE Relations
export const e2eeUserKeysRelations = relations(e2eeUserKeys, ({ one }) => ({
	user: one(users, {
		fields: [e2eeUserKeys.userId],
		references: [users.userId],
	}),
}));

export const e2eeDevicesRelations = relations(e2eeDevices, ({ one, many }) => ({
	user: one(users, {
		fields: [e2eeDevices.userId],
		references: [users.userId],
	}),
	prekeys: many(e2eePrekeys),
}));

export const e2eePrekeysRelations = relations(e2eePrekeys, ({ one }) => ({
	device: one(e2eeDevices, {
		fields: [e2eePrekeys.deviceId],
		references: [e2eeDevices.id],
	}),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
	createdBy: one(users, {
		fields: [conversations.createdBy],
		references: [users.userId],
	}),
	participants: many(conversationParticipants),
	messages: many(messages),
}));

export const conversationParticipantsRelations = relations(conversationParticipants, ({ one }) => ({
	conversation: one(conversations, {
		fields: [conversationParticipants.conversationId],
		references: [conversations.id],
	}),
	user: one(users, {
		fields: [conversationParticipants.userId],
		references: [users.userId],
	}),
}));

export const messagesRelations = relations(messages, ({ one, many }) => ({
	conversation: one(conversations, {
		fields: [messages.conversationId],
		references: [conversations.id],
	}),
	sender: one(users, {
		fields: [messages.senderUserId],
		references: [users.userId],
	}),
	senderDevice: one(e2eeDevices, {
		fields: [messages.senderDeviceId],
		references: [e2eeDevices.id],
	}),
	envelopes: many(messageEnvelopes),
	blindIndexes: many(messagesBlindIndex),
}));

export const messageEnvelopesRelations = relations(messageEnvelopes, ({ one }) => ({
	message: one(messages, {
		fields: [messageEnvelopes.messageId],
		references: [messages.id],
	}),
	recipient: one(users, {
		fields: [messageEnvelopes.recipientUserId],
		references: [users.userId],
	}),
}));

export const messagesBlindIndexRelations = relations(messagesBlindIndex, ({ one }) => ({
	message: one(messages, {
		fields: [messagesBlindIndex.messageId],
		references: [messages.id],
	}),
}));

// Marketplace Relations
export const tagsRelations = relations(tags, ({ many }) => ({
	listingTags: many(listingTags),
	commissionListingTags: many(commissionListingTags),
}));

export const listingsRelations = relations(listings, ({ one, many }) => ({
	artist: one(users, {
		fields: [listings.artistId],
		references: [users.userId],
	}),
	listingTags: many(listingTags),
	orderItems: many(orderItems),
}));

export const listingTagsRelations = relations(listingTags, ({ one }) => ({
	listing: one(listings, {
		fields: [listingTags.listingId],
		references: [listings.id],
	}),
	tag: one(tags, {
		fields: [listingTags.tagId],
		references: [tags.id],
	}),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
	buyer: one(users, {
		fields: [orders.buyerId],
		references: [users.userId],
	}),
	seller: one(users, {
		fields: [orders.sellerId],
		references: [users.userId],
	}),
	items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one, many }) => ({
	order: one(orders, {
		fields: [orderItems.orderId],
		references: [orders.id],
	}),
	listing: one(listings, {
		fields: [orderItems.listingId],
		references: [listings.id],
	}),
	deliveries: many(digitalDeliveries),
}));

export const digitalDeliveriesRelations = relations(digitalDeliveries, ({ one }) => ({
	orderItem: one(orderItems, {
		fields: [digitalDeliveries.orderItemId],
		references: [orderItems.id],
	}),
}));

// Commission Relations
export const commissionListingsRelations = relations(commissionListings, ({ one, many }) => ({
	artist: one(users, {
		fields: [commissionListings.artistId],
		references: [users.userId],
	}),
	listingTags: many(commissionListingTags),
	requests: many(commissionRequests),
}));

export const commissionListingTagsRelations = relations(commissionListingTags, ({ one }) => ({
	listing: one(commissionListings, {
		fields: [commissionListingTags.listingId],
		references: [commissionListings.id],
	}),
	tag: one(tags, {
		fields: [commissionListingTags.tagId],
		references: [tags.id],
	}),
}));

export const commissionRequestsRelations = relations(commissionRequests, ({ one, many }) => ({
	listing: one(commissionListings, {
		fields: [commissionRequests.listingId],
		references: [commissionListings.id],
	}),
	client: one(users, {
		fields: [commissionRequests.clientId],
		references: [users.userId],
	}),
	artist: one(users, {
		fields: [commissionRequests.artistId],
		references: [users.userId],
	}),
	conversation: one(conversations, {
		fields: [commissionRequests.conversationId],
		references: [conversations.id],
	}),
	quotes: many(commissionQuotes),
	milestones: many(commissionMilestones),
}));

export const commissionQuotesRelations = relations(commissionQuotes, ({ one }) => ({
	request: one(commissionRequests, {
		fields: [commissionQuotes.requestId],
		references: [commissionRequests.id],
	}),
	artist: one(users, {
		fields: [commissionQuotes.artistId],
		references: [users.userId],
	}),
}));

export const commissionMilestonesRelations = relations(commissionMilestones, ({ one }) => ({
	request: one(commissionRequests, {
		fields: [commissionMilestones.requestId],
		references: [commissionRequests.id],
	}),
}));

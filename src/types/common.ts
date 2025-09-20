export type AccountType = "artist" | "client";
export type Role = "guest" | "member" | "admin" | "owner";
export type FeedRole = "member" | "moderator" | "admin" | "owner";
export type NotificationType =
	| "like"
	| "follow"
	| "reply"
	| "mention"
	| "quote"
	| "repost"
	| "activity"
	| "repost_like"
	| "repost_repost";

export type ConversationType = "dm" | "group" | "commission";
export type ListingKind = "digital" | "physical";
export type ListingStatus = "draft" | "published" | "paused" | "sold";
export type OrderStatus =
	| "created"
	| "payment_pending"
	| "paid"
	| "processing"
	| "delivered"
	| "completed"
	| "canceled"
	| "refunded";

export type CommissionStatus =
	| "pending"
	| "quoted"
	| "accepted"
	| "in_progress"
	| "delivered"
	| "completed"
	| "canceled";

export type MilestoneStatus =
	| "pending"
	| "paid"
	| "delivered"
	| "approved"
	| "rejected";

export interface BaseEntity {
	id: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface PaginationInfo {
	page: number;
	limit: number;
	total: number;
	hasMore: boolean;
	nextCursor?: string;
}

export interface SortOptions {
	field: string;
	direction: "asc" | "desc";
}

export interface FilterOptions {
	[key: string]: unknown;
}

export interface SearchOptions {
	query: string;
	fields: string[];
	fuzzy?: boolean;
}

export interface MediaItem {
	url: string;
	type: "image" | "video";
	width?: number;
	height?: number;
	alt?: string;
	thumbnail?: string;
}

export interface NotificationSettings {
	likes: "everyone" | "following" | "none";
	follows: "everyone" | "following" | "none";
	replies: "everyone" | "following" | "none";
	mentions: "everyone" | "following" | "none";
	quotes: "everyone" | "following" | "none";
	reposts: "everyone" | "following" | "none";
	activity: "everyone" | "following" | "none";
	repostLikes: "everyone" | "following" | "none";
	repostReposts: "everyone" | "following" | "none";
	push: boolean;
	email: boolean;
}

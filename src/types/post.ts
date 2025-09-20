export interface ImageMetadata {
	path: string;
	width: number;
	height: number;
	alt: string;
}

export interface Post {
	id: string;
	authorId: string;
	text?: string;
	images: ImageMetadata[];
	likeCount: number;
	repostCount: number;
	commentCount: number;
	bookmarkCount: number;
	feedId?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface PostWithAuthor extends Post {
	author: {
		userId: string;
		username: string;
		displayName: string;
		avatarUrl?: string;
		accentColor?: string;
		isPremium?: boolean;
	};
	feed?: {
		id: string;
		name: string;
		url: string;
		accentColor?: string;
	};
	isLiked?: boolean;
	isBookmarked?: boolean;
	isReposted?: boolean;
	stats?: {
		views_total: number;
		unique_viewers: number;
		last_view_at: string | null;
	};
}

export interface PostStats {
	postId: string;
	viewsTotal: number;
	uniqueViewers: number;
	lastViewAt?: Date;
}

export interface Comment {
	id: string;
	postId: string;
	authorId: string;
	text: string;
	isDeleted: boolean;
	createdAt: Date;
}

export interface CommentWithAuthor extends Comment {
	author: {
		userId: string;
		username: string;
		displayName: string;
		avatarUrl?: string;
		accentColor?: string;
	};
}

export interface PostImpression {
	id: number;
	postId: string;
	viewerId?: string;
	anonKey?: string;
	viewerKey: string;
	seenAt: Date;
}

export interface PostInteraction {
	postId: string;
	userId: string;
	createdAt: Date;
}

export type Like = PostInteraction;
export type Bookmark = PostInteraction;
export type Repost = PostInteraction;

// Bento grid types
export interface Tile {
	id: string;
	w: 1 | 2;
	h: 1 | 2;
	cover: {
		path: string;
		width: number;
		height: number;
		alt: string;
	};
}

export interface PlacedTile {
	x: number;
	y: number;
	w: 1 | 2;
	h: 1 | 2;
	tile: Tile;
}

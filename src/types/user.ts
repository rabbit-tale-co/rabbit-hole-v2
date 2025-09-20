export interface User {
	userId: string;
	username: string;
	displayName: string;
	accountType: "artist" | "client";
	role: "guest" | "member" | "admin" | "owner";
	isPremium: boolean;
	isPrivate: boolean;
	avatarUrl?: string;
	coverUrl?: string;
	accentColor?: string;
	bio?: string;
	stripeCustomerId?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface UserProfile extends User {
	followersCount: number;
	followingCount: number;
	postsCount: number;
	isFollowing?: boolean;
	isBlocked?: boolean;
}

export interface UserSettings {
	userId: string;
	likesNotifications: "everyone" | "following" | "none";
	followsNotifications: "everyone" | "following" | "none";
	repliesNotifications: "everyone" | "following" | "none";
	mentionsNotifications: "everyone" | "following" | "none";
	quotesNotifications: "everyone" | "following" | "none";
	repostsNotifications: "everyone" | "following" | "none";
	activityNotifications: "everyone" | "following" | "none";
	repostLikesNotifications: "everyone" | "following" | "none";
	repostRepostsNotifications: "everyone" | "following" | "none";
	pushNotifications: boolean;
	emailNotifications: boolean;
	showOnlineStatus: boolean;
	allowDirectMessages: "everyone" | "following" | "none";
	createdAt: Date;
	updatedAt: Date;
}

export interface FollowStats {
	followersCount: number;
	followingCount: number;
	isFollowing: boolean;
}

export interface UserSearchResult {
	userId: string;
	username: string;
	displayName: string;
	avatarUrl?: string;
	isFollowing?: boolean;
	isBlocked?: boolean;
}

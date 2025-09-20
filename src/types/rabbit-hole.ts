export interface RabbitHole {
	id: string;
	name: string;
	description?: string;
	avatarUrl?: string;
	coverUrl?: string;
	ownerId: string;
	url: string;
	isPublic: boolean;
	memberCount: number;
	postCount: number;
	likeCount: number;
	accentColor?: string;
	rules?: string[];
	createdAt: Date;
	updatedAt: Date;
}

export interface RabbitHoleWithOwner extends RabbitHole {
	owner: {
		userId: string;
		username: string;
		displayName: string;
		avatarUrl?: string;
		accentColor?: string;
	};
	isMember?: boolean;
	isLiked?: boolean;
	memberRole?: "member" | "moderator" | "admin" | "owner";
}

export interface RabbitHoleMember {
	id: string;
	feedId: string;
	userId: string;
	role: "member" | "moderator" | "admin" | "owner";
	joinedAt: Date;
	isLiked: boolean;
	likedAt?: Date;
}

export interface RabbitHoleMemberWithUser extends RabbitHoleMember {
	user: {
		userId: string;
		username: string;
		displayName: string;
		avatarUrl?: string;
		accentColor?: string;
	};
}

export interface RabbitHoleStats {
	feedId: string;
	memberCount: number;
	postCount: number;
	likeCount: number;
	lastActivity?: Date;
	updatedAt: Date;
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

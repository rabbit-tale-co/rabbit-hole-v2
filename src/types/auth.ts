export interface AuthUser {
	userId: string;
	email: string;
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
	createdAt: Date;
	updatedAt: Date;
}

export interface InviteKey {
	id: string;
	key: string;
	accountType: "artist" | "client";
	createdBy: string;
	usedBy?: string;
	usedAt?: Date;
	isActive: boolean;
	createdAt: Date;
}

export interface InviteKeyWithCreator extends InviteKey {
	creator: {
		userId: string;
		username: string;
		displayName: string;
		avatarUrl?: string;
	};
}

export interface InviteKeyInfo {
	id: string;
	key: string;
	accountType: "artist" | "client";
	createdBy: string;
	usedBy?: string;
	usedAt?: Date;
	isActive: boolean;
	createdAt: Date;
}

export interface Session {
	user: AuthUser;
	accessToken: string;
	refreshToken: string;
	expiresAt: Date;
}

export interface AuthError {
	message: string;
	code?: string;
	field?: string;
}

export interface ApiResponse<T = unknown> {
	success: boolean;
	data?: T;
	error?: string;
	message?: string;
}

export interface PaginatedResponse<T = unknown> {
	items: T[];
	hasMore: boolean;
	nextCursor?: string;
	total?: number;
}

export interface ApiError {
	message: string;
	code?: string;
	field?: string;
	details?: Record<string, unknown>;
}

export interface PaginationParams {
	limit?: number;
	offset?: number;
	cursor?: string;
}

export interface FeedParams extends PaginationParams {
	feedType?: "home" | "following" | "explore";
	feedId?: string;
	userId?: string;
}

export interface SearchParams extends PaginationParams {
	query: string;
	type?: "users" | "posts" | "rabbit-holes" | "all";
}

export interface FilterParams {
	accountType?: "artist" | "client";
	role?: "guest" | "member" | "admin" | "owner";
	isPublic?: boolean;
	isPremium?: boolean;
	dateFrom?: Date;
	dateTo?: Date;
}

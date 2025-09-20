import { z } from "zod";

export const profileUpdateSchema = z.object({
	displayName: z.string().min(2).max(50),
	username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
	bio: z.string().max(500).optional(),
	avatarUrl: z.url().optional(),
	coverUrl: z.url().optional(),
	accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const followUserSchema = z.object({
	userId: z.uuid(),
});

export const unfollowUserSchema = z.object({
	userId: z.uuid(),
});

export const blockUserSchema = z.object({
	userId: z.uuid(),
	reason: z.string().optional(),
});

export const unblockUserSchema = z.object({
	userId: z.uuid(),
});

export const userSettingsSchema = z.object({
	likesNotifications: z.enum(["everyone", "following", "none"]).default("everyone"),
	followsNotifications: z.enum(["everyone", "following", "none"]).default("everyone"),
	repliesNotifications: z.enum(["everyone", "following", "none"]).default("everyone"),
	mentionsNotifications: z.enum(["everyone", "following", "none"]).default("everyone"),
	quotesNotifications: z.enum(["everyone", "following", "none"]).default("everyone"),
	repostsNotifications: z.enum(["everyone", "following", "none"]).default("everyone"),
	activityNotifications: z.enum(["everyone", "following", "none"]).default("everyone"),
	repostLikesNotifications: z.enum(["everyone", "following", "none"]).default("everyone"),
	repostRepostsNotifications: z.enum(["everyone", "following", "none"]).default("everyone"),
	pushNotifications: z.boolean().default(true),
	emailNotifications: z.boolean().default(true),
	showOnlineStatus: z.boolean().default(true),
	allowDirectMessages: z.enum(["everyone", "following", "none"]).default("everyone"),
});

export const passwordChangeSchema = z.object({
	currentPassword: z.string().min(1, "Current password is required"),
	newPassword: z.string().min(8, "New password must be at least 8 characters"),
	confirmPassword: z.string().min(8, "Confirm password must be at least 8 characters"),
}).refine((data) => data.newPassword === data.confirmPassword, {
	message: "Passwords do not match",
	path: ["confirmPassword"],
}).refine((data) => data.newPassword !== data.currentPassword, {
	message: "New password cannot be the same as current password",
	path: ["newPassword"],
});

export const emailUpdateSchema = z.object({
	email: z.email("Invalid email address"),
});

export const deleteAccountSchema = z.object({
	username: z.string().min(1, "Username is required"),
	confirmation: z.string().refine((val) => val === "DELETE", {
		message: "Please type DELETE to confirm",
	}),
});

export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>;
export type FollowUserData = z.infer<typeof followUserSchema>;
export type UnfollowUserData = z.infer<typeof unfollowUserSchema>;
export type BlockUserData = z.infer<typeof blockUserSchema>;
export type UnblockUserData = z.infer<typeof unblockUserSchema>;
export type UserSettingsData = z.infer<typeof userSettingsSchema>;
export type PasswordChangeData = z.infer<typeof passwordChangeSchema>;
export type EmailUpdateData = z.infer<typeof emailUpdateSchema>;
export type DeleteAccountData = z.infer<typeof deleteAccountSchema>;

"use client";

import { useMedia } from "./useMedia";
import { removeAvatar, removeCover } from "@/app/actions/storage";
import { useCallback } from "react";
import { toast } from "sonner";

interface UseProfileMediaOptions {
  userId?: string | null;
  onRefreshed?: () => Promise<void> | void;
  isPremium?: boolean;
}

export function useProfileMedia(options: UseProfileMediaOptions = {}) {
  const { userId, onRefreshed, isPremium = false } = options;

  const { uploadFile, uploadViaPicker, uploadFromFile, uploadFromBlob } = useMedia({
    userId,
    isPremium,
    onSuccess: async () => {
      await onRefreshed?.();
      // Dispatch custom event for profile updates
      try {
        window.dispatchEvent(new CustomEvent("profile:updated"));
      } catch {}
    },
  });

  // Avatar upload via picker
  const uploadAvatarViaPicker = useCallback(() => {
    uploadViaPicker("image", "avatar", "image/*");
  }, [uploadViaPicker]);

  // Cover upload via picker
  const uploadCoverViaPicker = useCallback(() => {
    uploadViaPicker("image", "cover", "image/*");
  }, [uploadViaPicker]);

  // Avatar upload from File
  const uploadAvatarFromFile = useCallback(async (file: File) => {
    return await uploadFromFile(file, "image", "avatar");
  }, [uploadFromFile]);

  // Cover upload from File
  const uploadCoverFromFile = useCallback(async (file: File) => {
    return await uploadFromFile(file, "image", "cover");
  }, [uploadFromFile]);

  // Avatar upload from cropped Blob
  const uploadAvatarFromCropped = useCallback(async (blob: Blob) => {
    return await uploadFromBlob(blob, "image", "avatar", "avatar");
  }, [uploadFromBlob]);

  // Cover upload from cropped Blob
  const uploadCoverFromCropped = useCallback(async (blob: Blob) => {
    return await uploadFromBlob(blob, "image", "cover", "cover");
  }, [uploadFromBlob]);

  // GIF upload with crop for avatar
  const uploadGifAvatarWithCrop = useCallback(async (
    file: File,
    crop: { x: number; y: number; w: number; h: number },
  ) => {
    if (!userId) return null;

    // For now, just upload the file without crop processing
    // TODO: Implement crop processing
    return await uploadFile(file, "image", "avatar");
  }, [userId, uploadFile]);

  // GIF upload with crop for cover
  const uploadGifCoverWithCrop = useCallback(async (
    file: File,
    crop: { x: number; y: number; w: number; h: number },
  ) => {
    if (!userId) return null;

    // For now, just upload the file without crop processing
    // TODO: Implement crop processing
    return await uploadFile(file, "image", "cover");
  }, [userId, uploadFile]);

  // Remove functions
  const removeAvatarSafely = useCallback(async () => {
    if (!userId) return;

    const p = removeAvatar(userId);
    toast.promise(p, {
      loading: "Removing avatar...",
      success: "Avatar removed",
      error: "Failed to remove avatar",
    });

    const result = await p;
    if (result.success) {
      await onRefreshed?.();
      try {
        window.dispatchEvent(new CustomEvent("profile:updated"));
      } catch {}
    }
  }, [userId, onRefreshed]);

  const removeCoverSafely = useCallback(async () => {
    if (!userId) return;

    const p = removeCover(userId);
    toast.promise(p, {
      loading: "Removing cover...",
      success: "Cover removed",
      error: "Failed to remove cover",
    });

    const result = await p;
    if (result.success) {
      await onRefreshed?.();
      try {
        window.dispatchEvent(new CustomEvent("profile:updated"));
      } catch {}
    }
  }, [userId, onRefreshed]);

  return {
    uploadCoverViaPicker,
    uploadAvatarViaPicker,
    removeCoverSafely,
    removeAvatarSafely,
    uploadAvatarFromCropped,
    uploadCoverFromCropped,
    uploadAvatarFromFile,
    uploadCoverFromFile,
    uploadGifAvatarWithCrop,
    uploadGifCoverWithCrop,
  };
}

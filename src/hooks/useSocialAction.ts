"use client";

import { useCallback, useState } from "react";

type ActionType = 'like' | 'repost' | 'bookmark';

interface UseSocialActionProps {
  postId: string;
  actionType: ActionType;
  initialActive: boolean;
  initialCount: number;
  onSuccess?: () => void;
}

export function useSocialAction({
  postId: _postId,
  actionType,
  initialActive,
  initialCount,
  onSuccess,
}: UseSocialActionProps) {
  const [active, setActive] = useState(initialActive);
  const [count, setCount] = useState(initialCount);

  const handleAction = useCallback(async () => {
    try {
      // Optimistic update - batch state updates
      const newActive = !active;
      const newCount = newActive ? count + 1 : Math.max(0, count - 1);

      // Batch state updates to prevent multiple re-renders
      setActive(newActive);
      setCount(newCount);

      // Call onSuccess immediately for better UX
      onSuccess?.();

      // TODO: Replace with actual API call
      // const response = await fetch(`/api/posts/${postId}/${actionType}`, {
      //   method: newActive ? 'POST' : 'DELETE',
      //   headers: { 'Content-Type': 'application/json' },
      // });
      // if (!response.ok) {
      //   // Revert on error
      //   setActive(!newActive);
      //   setCount(count);
      //   throw new Error(`Failed to update ${actionType}`);
      // }
    } catch (error) {
      console.error(`Error updating ${actionType}:`, error);
      // Revert optimistic update
      setActive(!active);
      setCount(count);
    }
  }, [active, count, actionType, onSuccess]);

  const updateState = useCallback((newActive: boolean, newCount: number) => {
    setActive(newActive);
    setCount(newCount);
  }, []);

  return {
    active,
    count,
    handleAction,
    updateState,
  };
}

// Legacy hook for backward compatibility
export function useLikeAction({
  postId,
  initialLiked,
  initialCount,
  onSuccess,
}: {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
  onSuccess?: () => void;
}) {
  const { active: liked, count: likesCount, handleAction: handleLike, updateState } = useSocialAction({
    postId,
    actionType: 'like',
    initialActive: initialLiked,
    initialCount,
    onSuccess,
  });

  return {
    liked,
    likesCount,
    handleLike,
    updateState: (newLiked: boolean, newCount: number) => updateState(newLiked, newCount),
  };
}

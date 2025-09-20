// Simple follow hook for now
export function useFollowLazy(userId: string, isOpen: boolean) {
  return {
    loading: false,
    isFollowing: false,
    followers: 0,
    following: 0,
    canFollow: true,
    toggleFollow: () => {},
    loaded: true,
  };
}

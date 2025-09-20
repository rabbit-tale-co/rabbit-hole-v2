"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

interface Session {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
  ipAddress: string;
  userAgent: string;
}

interface UseSessionManagementOptions {
  onSessionRevoked?: (sessionId: string) => void;
  onAllSessionsRevoked?: () => void;
}

export function useSessionManagement(options: UseSessionManagementOptions = {}) {
  const { onSessionRevoked, onAllSessionsRevoked } = options;
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Mock data for now - replace with actual API calls
  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      // TODO: Implement actual session loading from API
      const mockSessions: Session[] = [
        {
          id: "current-session",
          device: "Chrome on Windows",
          location: "Warsaw, Poland",
          lastActive: new Date().toISOString(),
          current: true,
          ipAddress: "192.168.1.1",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        },
        {
          id: "mobile-session",
          device: "Safari on iPhone",
          location: "Krakow, Poland",
          lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
          current: false,
          ipAddress: "192.168.1.2",
          userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"
        },
        {
          id: "tablet-session",
          device: "Chrome on iPad",
          location: "Gdansk, Poland",
          lastActive: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
          current: false,
          ipAddress: "192.168.1.3",
          userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)"
        }
      ];

      setSessions(mockSessions);
    } catch (error) {
      console.error("Failed to load sessions:", error);
      toast.error("Failed to load sessions");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const revokeSession = useCallback(async (sessionId: string) => {
    try {
      // TODO: Implement actual session revocation API call
      console.log("Revoking session:", sessionId);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      setSessions(prev => prev.filter(session => session.id !== sessionId));
      onSessionRevoked?.(sessionId);
      toast.success("Session revoked successfully");
    } catch (error) {
      console.error("Failed to revoke session:", error);
      toast.error("Failed to revoke session");
    }
  }, [onSessionRevoked]);

  const revokeAllOtherSessions = useCallback(async () => {
    try {
      // TODO: Implement actual revoke all sessions API call
      console.log("Revoking all other sessions");

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      const currentSession = sessions.find(session => session.current);
      setSessions(currentSession ? [currentSession] : []);
      onAllSessionsRevoked?.();
      toast.success("All other sessions revoked successfully");
    } catch (error) {
      console.error("Failed to revoke all sessions:", error);
      toast.error("Failed to revoke all sessions");
    }
  }, [sessions, onAllSessionsRevoked]);

  const refreshSessions = useCallback(async () => {
    await loadSessions();
  }, [loadSessions]);

  return {
    sessions,
    isLoading,
    loadSessions,
    revokeSession,
    revokeAllOtherSessions,
    refreshSessions,
  };
}

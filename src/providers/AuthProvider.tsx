"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AuthUser, Session } from "@/types/auth";
import type { RegisterData } from "@/schemas/auth";
import { createUserProfile } from "@/app/actions/profile";

// Map database user data to AuthUser format
function mapDbUserToAuthUser(dbUser: {
  user_id: string;
  email: string;
  username: string;
  display_name: string;
  account_type: "artist" | "client";
  role: "guest" | "member" | "admin" | "owner";
  is_premium?: boolean;
  is_private?: boolean;
  avatar_url?: string | null;
  cover_url?: string | null;
  accent_color?: string | null;
  bio?: string | null;
  created_at: string;
  updated_at: string;
}): AuthUser {
  return {
    userId: dbUser.user_id,
    email: dbUser.email,
    username: dbUser.username,
    displayName: dbUser.display_name,
    accountType: dbUser.account_type,
    role: dbUser.role,
    isPremium: dbUser.is_premium || false,
    isPrivate: dbUser.is_private || false,
    avatarUrl: dbUser.avatar_url || undefined,
    coverUrl: dbUser.cover_url || undefined,
    accentColor: dbUser.accent_color || undefined,
    bio: dbUser.bio || undefined,
    createdAt: new Date(dbUser.created_at),
    updatedAt: new Date(dbUser.updated_at),
  };
}

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: RegisterData) => Promise<void>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  onAuthStateChange?: (callback: (user: AuthUser | null) => void) => () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.error("Error getting session:", error);
      } else if (session?.user) {
        // Fetch user profile
        const { data: profile } = await supabase
          .from("users")
          .select("*")
          .eq("user_id", session.user.id)
          .single();

        if (profile) {
          const authUser = mapDbUserToAuthUser(profile);
          setUser(authUser);
          setSession({
            user: authUser,
            accessToken: session.access_token,
            refreshToken: session.refresh_token || "",
            expiresAt: new Date((session.expires_at || 0) * 1000),
          });
        } else {
          // User profile doesn't exist, create it (email confirmation case)
          try {
            const result = await createUserProfile(session.user.id, session.user.user_metadata || {});
            if (result.success) {
              // Fetch the newly created profile
              const { data: newProfile } = await supabase
                .from("users")
                .select("*")
                .eq("user_id", session.user.id)
                .single();

              if (newProfile) {
                const authUser = mapDbUserToAuthUser(newProfile);
                setUser(authUser);
                setSession({
                  user: authUser,
                  accessToken: session.access_token,
                  refreshToken: session.refresh_token || "",
                  expiresAt: new Date((session.expires_at || 0) * 1000),
                });
              }
            }
          } catch (error) {
            console.error("Failed to create user profile:", error);
          }
        }
      }
      setLoading(false);
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session?.user) {
          // First, try to fetch existing user profile
          const { data: profile } = await supabase
            .from("users")
            .select("*")
            .eq("user_id", session.user.id)
            .single();

          if (profile) {
            // User profile exists, set it
            const authUser = mapDbUserToAuthUser(profile);
            setUser(authUser);
            setSession({
              user: authUser,
              accessToken: session.access_token,
              refreshToken: session.refresh_token || "",
              expiresAt: new Date((session.expires_at || 0) * 1000),
            });
          } else {
            // User profile doesn't exist, create it (email confirmation case)
            try {
              const result = await createUserProfile(session.user.id, session.user.user_metadata || {});
              if (result.success) {
                // Fetch the newly created profile
                const { data: newProfile } = await supabase
                  .from("users")
                  .select("*")
                  .eq("user_id", session.user.id)
                  .single();

                if (newProfile) {
                  setUser(newProfile);
                  setSession({
                    user: newProfile,
                    accessToken: session.access_token,
                    refreshToken: session.refresh_token || "",
                    expiresAt: new Date((session.expires_at || 0) * 1000),
                  });
                }
              }
            } catch (error) {
              console.error("Failed to create user profile:", error);
            }
          }
        } else if (event === "SIGNED_OUT") {
          setUser(null);
          setSession(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  const signUp = async (data: {
    email: string;
    password: string;
    displayName: string;
    username: string;
    accountType: "artist" | "client";
    inviteKey?: string;
  }) => {
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          display_name: data.displayName,
          username: data.username,
          account_type: data.accountType,
          invite_key: data.inviteKey,
        },
      },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const refreshSession = async () => {
    const { data: { session }, error } = await supabase.auth.refreshSession();
    if (error) throw error;
    if (session?.user) {
      // Fetch updated user profile
      const { data: profile } = await supabase
        .from("users")
        .select("*")
        .eq("user_id", session.user.id)
        .single();

      if (profile) {
        const authUser = mapDbUserToAuthUser(profile);
        setUser(authUser);
        setSession({
          user: authUser,
          accessToken: session.access_token,
          refreshToken: session.refresh_token || "",
          expiresAt: new Date((session.expires_at || 0) * 1000),
        });
      }
    }
  };

  const onAuthStateChange = (callback: (user: AuthUser | null) => void) => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session?.user) {
          const { data: profile } = await supabase
            .from("users")
            .select("*")
            .eq("user_id", session.user.id)
            .single();

          if (profile) {
            callback(profile);
          }
        } else if (event === "SIGNED_OUT") {
          callback(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      loading,
      signIn,
      signUp,
      signOut,
      refreshSession,
      onAuthStateChange,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

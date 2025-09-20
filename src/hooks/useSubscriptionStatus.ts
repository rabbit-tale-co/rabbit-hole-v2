"use client";

import { useCallback, useState, useEffect } from "react";
import { toast } from "sonner";

export type SubscriptionStatus = "active" | "inactive" | "cancelled" | "past_due" | "trialing";
export type SubscriptionPlan = "free" | "premium" | "pro" | "enterprise";

interface Subscription {
  id: string;
  status: SubscriptionStatus;
  plan: SubscriptionPlan;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialEnd?: string;
  price: {
    amount: number;
    currency: string;
    interval: "month" | "year";
  };
  features: string[];
  usage: {
    posts: number;
    maxPosts: number;
    storage: number;
    maxStorage: number;
  };
}

interface UseSubscriptionStatusOptions {
  onSubscriptionUpdated?: (subscription: Subscription) => void;
  onSubscriptionCancelled?: () => void;
  onSubscriptionReactivated?: () => void;
}

export function useSubscriptionStatus(options: UseSubscriptionStatusOptions = {}) {
  const { onSubscriptionUpdated, onSubscriptionCancelled, onSubscriptionReactivated } = options;
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Mock data for now - replace with actual API calls
  const loadSubscription = useCallback(async () => {
    setIsLoading(true);
    try {
      // TODO: Implement actual subscription loading from API
      const mockSubscription: Subscription = {
        id: "sub_123456789",
        status: "active",
        plan: "premium",
        currentPeriodStart: new Date().toISOString(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        cancelAtPeriodEnd: false,
        price: {
          amount: 999, // $9.99 in cents
          currency: "usd",
          interval: "month"
        },
        features: [
          "Unlimited posts",
          "Advanced analytics",
          "Priority support",
          "Custom themes",
          "API access"
        ],
        usage: {
          posts: 45,
          maxPosts: -1, // -1 means unlimited
          storage: 2.5, // GB
          maxStorage: 100 // GB
        }
      };

      setSubscription(mockSubscription);
    } catch (error) {
      console.error("Failed to load subscription:", error);
      toast.error("Failed to load subscription");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cancelSubscription = useCallback(async () => {
    if (!subscription) return;

    setIsUpdating(true);
    try {
      // TODO: Implement actual subscription cancellation API call
      console.log("Cancelling subscription:", subscription.id);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      setSubscription(prev => prev ? {
        ...prev,
        cancelAtPeriodEnd: true
      } : null);

      onSubscriptionCancelled?.();
      toast.success("Subscription will be cancelled at the end of the current period");
    } catch (error) {
      console.error("Failed to cancel subscription:", error);
      toast.error("Failed to cancel subscription");
    } finally {
      setIsUpdating(false);
    }
  }, [subscription, onSubscriptionCancelled]);

  const reactivateSubscription = useCallback(async () => {
    if (!subscription) return;

    setIsUpdating(true);
    try {
      // TODO: Implement actual subscription reactivation API call
      console.log("Reactivating subscription:", subscription.id);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      setSubscription(prev => prev ? {
        ...prev,
        cancelAtPeriodEnd: false
      } : null);

      onSubscriptionReactivated?.();
      toast.success("Subscription reactivated successfully");
    } catch (error) {
      console.error("Failed to reactivate subscription:", error);
      toast.error("Failed to reactivate subscription");
    } finally {
      setIsUpdating(false);
    }
  }, [subscription, onSubscriptionReactivated]);

  const updateSubscription = useCallback(async (newPlan: SubscriptionPlan) => {
    if (!subscription) return;

    setIsUpdating(true);
    try {
      // TODO: Implement actual subscription update API call
      console.log("Updating subscription to plan:", newPlan);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      const updatedSubscription: Subscription = {
        ...subscription,
        plan: newPlan,
        price: {
          amount: newPlan === "premium" ? 999 : newPlan === "pro" ? 1999 : 4999,
          currency: "usd",
          interval: "month"
        },
        features: newPlan === "premium" ? [
          "Unlimited posts",
          "Advanced analytics",
          "Priority support"
        ] : newPlan === "pro" ? [
          "Unlimited posts",
          "Advanced analytics",
          "Priority support",
          "Custom themes",
          "API access",
          "Team collaboration"
        ] : [
          "Everything in Pro",
          "Dedicated support",
          "Custom integrations",
          "SLA guarantee"
        ]
      };

      setSubscription(updatedSubscription);
      onSubscriptionUpdated?.(updatedSubscription);
      toast.success(`Subscription updated to ${newPlan} plan`);
    } catch (error) {
      console.error("Failed to update subscription:", error);
      toast.error("Failed to update subscription");
    } finally {
      setIsUpdating(false);
    }
  }, [subscription, onSubscriptionUpdated]);

  const refreshSubscription = useCallback(async () => {
    await loadSubscription();
  }, [loadSubscription]);

  // Load subscription on mount
  useEffect(() => {
    loadSubscription();
  }, [loadSubscription]);

  // Helper functions
  const isActive = subscription?.status === "active";
  const isTrialing = subscription?.status === "trialing";
  const isCancelled = subscription?.cancelAtPeriodEnd;
  const isPastDue = subscription?.status === "past_due";

  const daysUntilRenewal = subscription ?
    Math.ceil((new Date(subscription.currentPeriodEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;

  const daysUntilTrialEnd = subscription?.trialEnd ?
    Math.ceil((new Date(subscription.trialEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;

  const usagePercentage = subscription ? {
    posts: subscription.usage.maxPosts === -1 ? 0 : (subscription.usage.posts / subscription.usage.maxPosts) * 100,
    storage: (subscription.usage.storage / subscription.usage.maxStorage) * 100
  } : { posts: 0, storage: 0 };

  return {
    subscription,
    isLoading,
    isUpdating,
    isActive,
    isTrialing,
    isCancelled,
    isPastDue,
    daysUntilRenewal,
    daysUntilTrialEnd,
    usagePercentage,
    loadSubscription,
    cancelSubscription,
    reactivateSubscription,
    updateSubscription,
    refreshSubscription,
  };
}

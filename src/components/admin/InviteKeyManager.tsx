"use client";

import { useState, useEffect, useId, useTransition, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Copy, Plus, Trash2, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { createInviteKey, getInviteKeys, deleteInviteKey } from "@/app/actions/admin";

interface InviteKey {
  id: string;
  key: string;
  account_type: "artist";
  created_by: string;
  used_by?: string;
  used_at?: string;
  is_active: boolean;
  created_at: string;
}

interface InviteKeyManagerProps {
  currentUserId: string;
}

export function InviteKeyManager({ currentUserId }: InviteKeyManagerProps) {
  const [inviteKeys, setInviteKeys] = useState<InviteKey[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const quantityId = useId();

  // Use useTransition for loading states
  const [isPending, startTransition] = useTransition();

  const [newKeyData, setNewKeyData] = useState({
    quantity: 1,
  });

  const loadInviteKeys = useCallback(async () => {
    startTransition(async () => {
      try {
        const result = await getInviteKeys();
        if (result.success && result.data) {
          setInviteKeys(result.data);
        }
      } catch (error) {
        console.error(error);
        toast.error("Failed to load invite keys");
      }
    });
  }, []);

  // Load invite keys on mount
  useEffect(() => {
    loadInviteKeys();
  }, [loadInviteKeys]);

  const createKey = () => {
    startTransition(async () => {
      try {
        const result = await createInviteKey({
          accountType: "artist",
          quantity: newKeyData.quantity,
          createdBy: currentUserId,
        });

        if (result.success) {
          toast.success(`Created ${newKeyData.quantity} invite key(s)`);
          await loadInviteKeys();
          setNewKeyData({ quantity: 1 });
        } else {
          toast.error(result.error || "Failed to create invite key");
        }
      } catch (error) {
        toast.error("Failed to create invite key");
      }
    });
  };

  const deleteKey = (keyId: string) => {
    startTransition(async () => {
      try {
        const result = await deleteInviteKey(keyId);
        if (result.success) {
          toast.success("Invite key deleted");
          await loadInviteKeys();
        } else {
          toast.error(result.error || "Failed to delete invite key");
        }
      } catch (error) {
        toast.error("Failed to delete invite key");
      }
    });
  };

  const copyToClipboard = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);
      toast.success("Key copied to clipboard");
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (error) {
      toast.error("Failed to copy key");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (key: InviteKey) => {
    if (!key.is_active) {
      return <Badge variant="secondary">Used</Badge>;
    }
    return <Badge variant="default">Active</Badge>;
  };

  const getAccountTypeBadge = () => {
    return <Badge variant="default">Artist</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Create New Key Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create Invite Keys
          </CardTitle>
          <CardDescription>
            Generate invite keys for new artists to join the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor={quantityId}>Quantity</Label>
              <Input
                id={quantityId}
                type="number"
                min="1"
                max="10"
                value={newKeyData.quantity}
                onChange={(e) =>
                  setNewKeyData(prev => ({
                    ...prev,
                    quantity: Math.max(1, Math.min(10, Number.parseInt(e.target.value, 10) || 1))
                  }))
                }
              />
              <p className="text-xs text-muted-foreground">
                Creating artist invite keys
              </p>
            </div>

            <div className="flex items-end">
              <Button
                onClick={createKey}
                disabled={isPending}
                className="w-full"
              >
                {isPending ? "Creating..." : "Create Artist Key(s)"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing Keys Section */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Invite Keys</CardTitle>
          <CardDescription>
            Manage your created invite keys
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
              <p className="mt-2 text-sm text-muted-foreground">Loading keys...</p>
            </div>
          ) : inviteKeys.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No invite keys created yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {inviteKeys.map((key) => (
                <div
                  key={key.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <code className="px-2 py-1 bg-muted rounded text-sm font-mono">
                        {key.key}
                      </code>
                      {getStatusBadge(key)}
                      {getAccountTypeBadge()}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Created: {formatDate(key.created_at)}</span>
                      {key.used_at && (
                        <span>Used: {formatDate(key.used_at)}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(key.key)}
                    >
                      {copiedKey === key.key ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>

                    {key.is_active && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteKey(key.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

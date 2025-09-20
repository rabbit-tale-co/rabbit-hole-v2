import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { InviteKeyManager } from "@/components/admin/InviteKeyManager";

export default async function AdminPage() {
  const supabase = await createClient();

  // Check if user is authenticated
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/auth/login");
  }

  // Check if user has admin permissions
  const { data: userProfile } = await supabase
    .from("users")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (!userProfile || !["admin", "owner"].includes(userProfile.role)) {
    redirect("/");
  }

  return (
    <div className="container mx-auto py-8">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground">
            Manage invite keys and platform settings
          </p>
        </div>

        <InviteKeyManager currentUserId={user.id} />
      </div>
    </div>
  );
}

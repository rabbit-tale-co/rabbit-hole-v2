import { notFound } from "next/navigation";
import { getUserByUsername, getUserStats } from "@/app/actions/user";
import { UserProfileWrapper } from "@/components/user/UserProfileWrapper";

interface UserPageProps {
  params: Promise<{
    username: string;
  }>;
}

export default async function UserPage({ params }: UserPageProps) {
  const { username } = await params;

  // Fetch initial data for SSR
  const [userResult, statsResult] = await Promise.all([
    getUserByUsername(username),
    getUserByUsername(username).then(async (result) => {
      if (result.success && result.data) {
        const stats = await getUserStats(result.data.user_id);
        return stats;
      }
      return { success: false, data: { posts: 0, followers: 0, following: 0 } };
    }),
  ]);

  if (!userResult.success || !userResult.data) {
    notFound();
  }

  return (
    <UserProfileWrapper
      username={username}
      initialUser={userResult.data}
      initialStats={statsResult.success ? statsResult.data : { posts: 0, followers: 0, following: 0 }}
    />
  );
}

export async function generateMetadata({ params }: UserPageProps) {
  const { username } = await params;

  const userResult = await getUserByUsername(username);
  if (!userResult.success || !userResult.data) {
    return {
      title: "User not found",
    };
  }

  const user = userResult.data;

  return {
    title: `${user.display_name} (@${username})`,
    description: user.bio || `View ${user.display_name}'s profile on Rabbit Hole`,
    openGraph: {
      title: `${user.display_name} (@${username})`,
      description: user.bio || `View ${user.display_name}'s profile on Rabbit Hole`,
      images: user.avatar_url ? [user.avatar_url] : [],
    },
  };
}

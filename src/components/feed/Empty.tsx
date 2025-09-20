import { Home, Users, Compass, Plus } from "lucide-react";

type EmptyStateVariant = "home" | "following" | "explore";

interface EmptyProps {
  variant: EmptyStateVariant;
}

export function Empty({ variant }: EmptyProps) {
  const getEmptyState = () => {
    switch (variant) {
      case "home":
        return {
          icon: Home,
          title: "Welcome to RabbitHole",
          description: "Discover amazing content from artists and creators. Start by following some people or explore trending posts.",
          action: "Explore",
          actionIcon: Compass,
        };
      case "following":
        return {
          icon: Users,
          title: "No posts from people you follow",
          description: "The people you follow haven't posted anything yet. Check back later or discover new content.",
          action: "Discover",
          actionIcon: Compass,
        };
      case "explore":
        return {
          icon: Compass,
          title: "Nothing to explore yet",
          description: "There's no trending content at the moment. Be the first to create something amazing!",
          action: "Create Post",
          actionIcon: Plus,
        };
      default:
        return {
          icon: Home,
          title: "Welcome to RabbitHole",
          description: "Discover amazing content from artists and creators.",
          action: "Explore",
          actionIcon: Compass,
        };
    }
  };

  const { icon: Icon, title, description, action, actionIcon: ActionIcon } = getEmptyState();

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
        <Icon className="w-12 h-12 text-muted-foreground" />
      </div>

      <h2 className="text-2xl font-semibold text-foreground mb-3">
        {title}
      </h2>

      <p className="text-muted-foreground mb-8 max-w-md">
        {description}
      </p>

      <button type="button" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
        <ActionIcon className="w-5 h-5" />
        {action}
      </button>
    </div>
  );
}

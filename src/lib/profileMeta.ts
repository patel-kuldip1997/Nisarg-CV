export interface StatItem {
  id: string;
  label: string;
  value: string;
  visible: boolean;
}

export interface PhotoConfig {
  size: "small" | "medium" | "large" | "xlarge";
  position: "center" | "top";
}

export interface HeroBadgeItem {
  type: "text" | "image" | "hidden" | string;
  value: string;
  icon?: string;
}

const DEFAULT_PHOTO_CONFIG: PhotoConfig = {
  size: "large",
  position: "top",
};

export function getLegacyStats(profile: any): StatItem[] {
  return [
    { id: "stat-exp", label: "Experience", value: profile?.yearsOfExp || "6+", visible: true },
    { id: "stat-tech", label: "Technologies", value: profile?.technologies || "30+", visible: true },
    { id: "stat-resolved", label: "Resolved", value: profile?.issuesResolved || "1000+", visible: true },
    { id: "stat-support", label: "Support", value: profile?.supportLevel || "24/7", visible: true },
  ];
}

export function parseProfileMeta(profile: any): {
  badges: HeroBadgeItem[];
  stats: StatItem[];
  photoConfig: PhotoConfig;
} {
  let rawItems: any[] = [];
  try {
    if (profile?.heroBadges) {
      const parsed = JSON.parse(profile.heroBadges);
      if (Array.isArray(parsed)) rawItems = parsed;
    }
  } catch {
    rawItems = [];
  }

  const badges: HeroBadgeItem[] = [];
  const customStats: StatItem[] = [];
  let photoConfig: PhotoConfig = { ...DEFAULT_PHOTO_CONFIG };

  for (const item of rawItems) {
    if (!item || typeof item !== "object") continue;
    if (item.type === "stat_item") {
      customStats.push({
        id: String(item.id || `stat-${customStats.length}`),
        label: String(item.label ?? ""),
        value: String(item.value ?? ""),
        visible: item.visible !== false,
      });
    } else if (item.type === "photo_config") {
      const validSizes = ["small", "medium", "large", "xlarge"];
      photoConfig = {
        size: validSizes.includes(item.size) ? item.size : "large",
        position: item.position === "center" ? "center" : "top",
      };
    } else {
      badges.push(item as HeroBadgeItem);
    }
  }

  return {
    badges,
    stats: customStats.length > 0 ? customStats : getLegacyStats(profile),
    photoConfig,
  };
}

export function serializeProfileMeta(
  badges: HeroBadgeItem[],
  stats: StatItem[],
  photoConfig: PhotoConfig
): string {
  const cleanBadges = badges.filter(
    (b) => b && b.type !== "stat_item" && b.type !== "photo_config"
  );
  const statEntries = stats.map((s) => ({
    type: "stat_item",
    id: s.id,
    label: s.label,
    value: s.value,
    visible: s.visible !== false,
  }));
  const photoEntry = {
    type: "photo_config",
    size: photoConfig.size,
    position: photoConfig.position,
  };
  return JSON.stringify([...cleanBadges, ...statEntries, photoEntry]);
}

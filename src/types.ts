export type ModCategory =
  | 'Worldgen & Biomes'
  | 'Structures'
  | 'Loot & Enchanting'
  | 'Villagers & Gameplay'
  | 'Performance & Core';

export interface ModItem {
  id: number;
  name: string;
  category: ModCategory;
  description: string;
}

export interface DimensionShowcase {
  index: string;
  id: 'overworld' | 'nether' | 'end';
  dimension: string;
  title: string;
  description: string;
  deepLore: string;
  imageUrl: string;
  highlights: string[];
  mods: string[];
}

export interface BadgeConfig {
  label: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  glow: boolean;
}

export interface BadgePreset extends BadgeConfig {
  id: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type UserRole = 'Owner' | 'Admin' | 'Player';

export interface UserProfile {
  uid: string;
  username: string;
  usernameLower: string;
  role: UserRole;
  customBadges: BadgeConfig[];
  avatarUrl?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorUsername: string;
  title: string;
  description: string;
  replyCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommunityReply {
  id: string;
  postId: string;
  authorId: string;
  authorUsername: string;
  content: string;
  createdAt?: unknown;
}

export type ActivePage = 'home' | 'join' | 'world' | 'mods' | 'rules' | 'community';

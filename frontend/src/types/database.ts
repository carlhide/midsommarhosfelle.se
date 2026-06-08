export type UserRole = 'admin' | 'user';

export interface Profile {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Song {
  id: string;
  title: string;
  lyrics: string;
  author_id: string;
  author_name: string;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  image_url: string;
  caption?: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
}

export interface PhotoLike {
  id: string;
  photo_id: string;
  user_id: string;
  created_at: string;
}

export interface PhotoComment {
  id: string;
  photo_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface ScavengerHuntItem {
  id: string;
  title: string;
  description: string;
  points: number;
  icon: string;
  completed_by: string[];
  created_at: string;
}

export interface UserScavengerProgress {
  id: string;
  user_id: string;
  item_id: string;
  photo_url?: string;
  completed_at: string;
  approved: boolean;
  approved_by?: string;
}

export interface LeaderboardEntry {
  user_id: string;
  user_name: string;
  user_avatar?: string;
  total_likes: number;
  total_photos: number;
  total_comments: number;
  scavenger_points: number;
  rank: number;
}
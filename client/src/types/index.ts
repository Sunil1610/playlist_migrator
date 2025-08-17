export interface User {
  id: string;
  displayName: string;
  email: string;
}

export interface AuthStatus {
  spotify: {
    authenticated: boolean;
    user: User | null;
  };
  google: {
    authenticated: boolean;
    user: User | null;
  };
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  description: string;
  tracks: {
    total: number;
  };
  images: Array<{
    url: string;
    height: number;
    width: number;
  }>;
  owner: {
    display_name: string;
    id: string;
  };
  public: boolean;
  external_urls: {
    spotify: string;
  };
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: string[];
  album: string;
  duration_ms: number;
  external_urls: {
    spotify: string;
  };
  searchQuery: string;
}

export interface YouTubeVideo {
  videoId: string;
  title: string;
  description: string;
  channelTitle: string;
  thumbnails: {
    default?: { url: string };
    medium?: { url: string };
    high?: { url: string };
  };
  publishedAt: string;
  url: string;
  score?: number;
}

export interface YouTubePlaylist {
  id: string;
  title: string;
  description: string;
  thumbnails: {
    default?: { url: string };
    medium?: { url: string };
    high?: { url: string };
  };
  publishedAt: string;
  itemCount: number;
  url: string;
}

export interface MigrationProgress {
  current: number;
  total: number;
  successful: number;
  failed: number;
  currentTrack: string | null;
}

export interface MigrationSession {
  id: string;
  status: 'started' | 'fetching_tracks' | 'creating_playlist' | 'migrating_tracks' | 'completed' | 'failed' | 'cancelled';
  spotifyPlaylistId: string;
  youtubePlaylistTitle: string;
  youtubePlaylistDescription: string;
  youtubePlaylistId?: string;
  youtubePlaylistUrl?: string;
  startTime: string;
  endTime?: string;
  progress: MigrationProgress;
  results?: MigrationResults;
  error?: string;
}

export interface MigrationResults {
  total: number;
  successful: number;
  failed: number;
  errors: Array<{
    track: string;
    artist: string;
    error: string;
  }>;
}

export interface MigrationPreview {
  totalTracks: number;
  previewMatches: Array<{
    spotifyTrack: SpotifyTrack;
    youtubeMatch: YouTubeVideo | null;
    hasMatch: boolean;
    error?: string;
  }>;
  estimatedMatchRate: number;
}
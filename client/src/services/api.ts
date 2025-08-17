import axios from 'axios';
import { AuthStatus, SpotifyPlaylist, SpotifyTrack, YouTubePlaylist, MigrationSession, MigrationPreview } from '../types';

// Determine API base URL based on environment
const getApiBaseUrl = () => {
  if (process.env.NODE_ENV === 'production') {
    // In production, API is served from the same domain
    return window.location.origin;
  }
  // In development, use the specified API URL or localhost
  return process.env.REACT_APP_API_URL || 'http://localhost:5000';
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth endpoints
export const authAPI = {
  getStatus: (): Promise<AuthStatus> =>
    api.get('/auth/status').then(res => res.data),
  
  loginSpotify: () => {
    window.location.href = `${API_BASE_URL}/auth/spotify`;
  },
  
  loginGoogle: () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
  },
  
  logoutSpotify: () =>
    api.post('/auth/logout/spotify').then(res => res.data),
  
  logoutGoogle: () =>
    api.post('/auth/logout/google').then(res => res.data),
  
  logout: () =>
    api.post('/auth/logout').then(res => res.data),
};

// Spotify endpoints
export const spotifyAPI = {
  getPlaylists: (): Promise<SpotifyPlaylist[]> =>
    api.get('/api/spotify/playlists').then(res => res.data),
  
  getPlaylist: (playlistId: string): Promise<{ playlistId: string; tracks: SpotifyTrack[] }> =>
    api.get(`/api/spotify/playlist/${playlistId}`).then(res => res.data),
  
  getProfile: () =>
    api.get('/api/spotify/profile').then(res => res.data),
  
  refreshToken: () =>
    api.post('/api/spotify/refresh-token').then(res => res.data),
};

// YouTube endpoints
export const youtubeAPI = {
  getPlaylists: (): Promise<YouTubePlaylist[]> =>
    api.get('/api/youtube/playlists').then(res => res.data),
  
  createPlaylist: (title: string, description?: string) =>
    api.post('/api/youtube/playlist', { title, description }).then(res => res.data),
  
  searchVideos: (query: string, maxResults?: number) =>
    api.get('/api/youtube/search', { params: { q: query, maxResults } }).then(res => res.data),
  
  addVideoToPlaylist: (playlistId: string, videoId: string) =>
    api.post(`/api/youtube/playlist/${playlistId}/video`, { videoId }).then(res => res.data),
  
  getPlaylistItems: (playlistId: string, maxResults?: number) =>
    api.get(`/api/youtube/playlist/${playlistId}/items`, { params: { maxResults } }).then(res => res.data),
  
  findMatch: (track: SpotifyTrack) =>
    api.post('/api/youtube/find-match', { track }).then(res => res.data),
};

// Migration endpoints
export const migrationAPI = {
  startMigration: (spotifyPlaylistId: string, youtubePlaylistTitle: string, youtubePlaylistDescription?: string) =>
    api.post('/api/migration/start', {
      spotifyPlaylistId,
      youtubePlaylistTitle,
      youtubePlaylistDescription
    }).then(res => res.data),
  
  getMigrationStatus: (migrationId: string): Promise<MigrationSession> =>
    api.get(`/api/migration/status/${migrationId}`).then(res => res.data),
  
  getMigrationHistory: (): Promise<MigrationSession[]> =>
    api.get('/api/migration/history').then(res => res.data),
  
  previewMigration: (spotifyPlaylistId: string): Promise<MigrationPreview> =>
    api.post('/api/migration/preview', { spotifyPlaylistId }).then(res => res.data),
  
  cancelMigration: (migrationId: string) =>
    api.post(`/api/migration/cancel/${migrationId}`).then(res => res.data),
};

// Error interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle authentication errors
      console.error('Authentication error:', error.response.data.error);
    }
    return Promise.reject(error);
  }
);

export default api;
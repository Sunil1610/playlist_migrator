const axios = require('axios');

class SpotifyService {
  constructor(accessToken) {
    this.accessToken = accessToken;
    this.baseURL = 'https://api.spotify.com/v1';
    this.axiosInstance = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });
  }

  // Get user's playlists
  async getUserPlaylists(limit = 50, offset = 0) {
    try {
      const response = await this.axiosInstance.get('/me/playlists', {
        params: { limit, offset }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch playlists: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  // Get all user's playlists (handles pagination)
  async getAllUserPlaylists() {
    try {
      let allPlaylists = [];
      let offset = 0;
      const limit = 50;
      
      while (true) {
        const response = await this.getUserPlaylists(limit, offset);
        allPlaylists = allPlaylists.concat(response.items);
        
        if (response.items.length < limit || !response.next) {
          break;
        }
        offset += limit;
      }
      
      return allPlaylists;
    } catch (error) {
      throw new Error(`Failed to fetch all playlists: ${error.message}`);
    }
  }

  // Get playlist tracks
  async getPlaylistTracks(playlistId, limit = 100, offset = 0) {
    try {
      const response = await this.axiosInstance.get(`/playlists/${playlistId}/tracks`, {
        params: { 
          limit, 
          offset,
          fields: 'items(track(id,name,artists(name),album(name),external_urls,duration_ms)),next,total'
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch playlist tracks: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  // Get all tracks from a playlist (handles pagination)
  async getAllPlaylistTracks(playlistId) {
    try {
      let allTracks = [];
      let offset = 0;
      const limit = 100;
      
      while (true) {
        const response = await this.getPlaylistTracks(playlistId, limit, offset);
        allTracks = allTracks.concat(response.items);
        
        if (response.items.length < limit || !response.next) {
          break;
        }
        offset += limit;
      }
      
      return allTracks.map(item => ({
        id: item.track.id,
        name: item.track.name,
        artists: item.track.artists.map(artist => artist.name),
        album: item.track.album.name,
        duration_ms: item.track.duration_ms,
        external_urls: item.track.external_urls,
        searchQuery: this.createSearchQuery(item.track)
      }));
    } catch (error) {
      throw new Error(`Failed to fetch all playlist tracks: ${error.message}`);
    }
  }

  // Create search query for YouTube
  createSearchQuery(track) {
    const artists = track.artists.map(artist => artist.name).join(' ');
    return `${artists} ${track.name}`;
  }

  // Get user profile
  async getUserProfile() {
    try {
      const response = await this.axiosInstance.get('/me');
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch user profile: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  // Refresh access token
  async refreshAccessToken(refreshToken) {
    try {
      const response = await axios.post('https://accounts.spotify.com/api/token', 
        new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          client_id: process.env.SPOTIFY_CLIENT_ID,
          client_secret: process.env.SPOTIFY_CLIENT_SECRET
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(`Failed to refresh token: ${error.response?.data?.error_description || error.message}`);
    }
  }
}

module.exports = SpotifyService;
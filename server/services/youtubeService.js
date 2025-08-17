const { google } = require('googleapis');

class YouTubeService {
  constructor(accessToken) {
    this.accessToken = accessToken;
    this.youtube = google.youtube({
      version: 'v3',
      auth: this.createOAuth2Client(accessToken)
    });
  }

  createOAuth2Client(accessToken) {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    
    oauth2Client.setCredentials({
      access_token: accessToken
    });
    
    return oauth2Client;
  }

  // Search for videos
  async searchVideos(query, maxResults = 5) {
    try {
      const response = await this.youtube.search.list({
        part: ['snippet'],
        q: query,
        type: 'video',
        maxResults,
        order: 'relevance',
        videoCategoryId: '10', // Music category
        fields: 'items(id(videoId),snippet(title,description,thumbnails,channelTitle,publishedAt))'
      });

      return response.data.items.map(item => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        channelTitle: item.snippet.channelTitle,
        thumbnails: item.snippet.thumbnails,
        publishedAt: item.snippet.publishedAt,
        url: `https://www.youtube.com/watch?v=${item.id.videoId}`
      }));
    } catch (error) {
      throw new Error(`Failed to search YouTube videos: ${error.message}`);
    }
  }

  // Create a new playlist
  async createPlaylist(title, description = '') {
    try {
      const response = await this.youtube.playlists.insert({
        part: ['snippet', 'status'],
        requestBody: {
          snippet: {
            title,
            description: description || `Migrated from Spotify: ${title}`,
            defaultLanguage: 'en'
          },
          status: {
            privacyStatus: 'private' // Can be 'private', 'public', or 'unlisted'
          }
        }
      });

      return {
        playlistId: response.data.id,
        title: response.data.snippet.title,
        description: response.data.snippet.description,
        url: `https://www.youtube.com/playlist?list=${response.data.id}`
      };
    } catch (error) {
      throw new Error(`Failed to create YouTube playlist: ${error.message}`);
    }
  }

  // Add video to playlist
  async addVideoToPlaylist(playlistId, videoId) {
    try {
      const response = await this.youtube.playlistItems.insert({
        part: ['snippet'],
        requestBody: {
          snippet: {
            playlistId,
            resourceId: {
              kind: 'youtube#video',
              videoId
            }
          }
        }
      });

      return {
        success: true,
        itemId: response.data.id,
        videoId: response.data.snippet.resourceId.videoId
      };
    } catch (error) {
      // Handle specific YouTube API errors
      if (error.code === 409) {
        return {
          success: false,
          error: 'Video already exists in playlist',
          videoId
        };
      }
      throw new Error(`Failed to add video to playlist: ${error.message}`);
    }
  }

  // Get user's playlists
  async getUserPlaylists(maxResults = 50) {
    try {
      const response = await this.youtube.playlists.list({
        part: ['snippet', 'contentDetails'],
        mine: true,
        maxResults,
        fields: 'items(id,snippet(title,description,thumbnails,publishedAt),contentDetails(itemCount))'
      });

      return response.data.items.map(playlist => ({
        id: playlist.id,
        title: playlist.snippet.title,
        description: playlist.snippet.description,
        thumbnails: playlist.snippet.thumbnails,
        publishedAt: playlist.snippet.publishedAt,
        itemCount: playlist.contentDetails.itemCount,
        url: `https://www.youtube.com/playlist?list=${playlist.id}`
      }));
    } catch (error) {
      throw new Error(`Failed to fetch YouTube playlists: ${error.message}`);
    }
  }

  // Get playlist items
  async getPlaylistItems(playlistId, maxResults = 50) {
    try {
      const response = await this.youtube.playlistItems.list({
        part: ['snippet'],
        playlistId,
        maxResults,
        fields: 'items(id,snippet(title,description,resourceId(videoId),thumbnails))'
      });

      return response.data.items.map(item => ({
        id: item.id,
        title: item.snippet.title,
        description: item.snippet.description,
        videoId: item.snippet.resourceId.videoId,
        thumbnails: item.snippet.thumbnails,
        url: `https://www.youtube.com/watch?v=${item.snippet.resourceId.videoId}`
      }));
    } catch (error) {
      throw new Error(`Failed to fetch playlist items: ${error.message}`);
    }
  }

  // Search for best match video for a track
  async findBestMatch(track, maxResults = 5) {
    try {
      const searchResults = await this.searchVideos(track.searchQuery, maxResults);
      
      if (searchResults.length === 0) {
        return null;
      }

      // Simple scoring algorithm - prioritize videos with track name and artist in title
      const scoredResults = searchResults.map(video => {
        let score = 0;
        const title = video.title.toLowerCase();
        const trackName = track.name.toLowerCase();
        const artistNames = track.artists.map(artist => artist.toLowerCase());

        // Check if track name is in title
        if (title.includes(trackName)) {
          score += 10;
        }

        // Check if any artist name is in title
        artistNames.forEach(artist => {
          if (title.includes(artist)) {
            score += 5;
          }
        });

        // Prefer music channels
        const musicKeywords = ['music', 'records', 'entertainment', 'official'];
        const channelTitle = video.channelTitle.toLowerCase();
        if (musicKeywords.some(keyword => channelTitle.includes(keyword))) {
          score += 3;
        }

        // Prefer videos with "official" in title
        if (title.includes('official')) {
          score += 2;
        }

        return { ...video, score };
      });

      // Sort by score and return best match
      scoredResults.sort((a, b) => b.score - a.score);
      return scoredResults[0];
    } catch (error) {
      console.error(`Error finding match for track "${track.name}":`, error.message);
      return null;
    }
  }

  // Batch add videos to playlist with progress tracking
  async batchAddToPlaylist(playlistId, tracks, progressCallback) {
    const results = {
      total: tracks.length,
      successful: 0,
      failed: 0,
      errors: []
    };

    for (let i = 0; i < tracks.length; i++) {
      const track = tracks[i];
      
      try {
        // Find best matching video
        const matchedVideo = await this.findBestMatch(track);
        
        if (matchedVideo) {
          // Add video to playlist
          const addResult = await this.addVideoToPlaylist(playlistId, matchedVideo.videoId);
          
          if (addResult.success) {
            results.successful++;
          } else {
            results.failed++;
            results.errors.push({
              track: track.name,
              artist: track.artists.join(', '),
              error: addResult.error
            });
          }
        } else {
          results.failed++;
          results.errors.push({
            track: track.name,
            artist: track.artists.join(', '),
            error: 'No matching video found'
          });
        }

        // Report progress
        if (progressCallback) {
          progressCallback({
            current: i + 1,
            total: tracks.length,
            currentTrack: track.name,
            successful: results.successful,
            failed: results.failed
          });
        }

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        results.failed++;
        results.errors.push({
          track: track.name,
          artist: track.artists.join(', '),
          error: error.message
        });
      }
    }

    return results;
  }
}

module.exports = YouTubeService;
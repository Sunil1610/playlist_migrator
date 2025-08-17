const express = require('express');
const YouTubeService = require('../services/youtubeService');
const router = express.Router();

// Middleware to check Google/YouTube authentication
const requireGoogleAuth = (req, res, next) => {
  if (!req.session.googleUser) {
    return res.status(401).json({ error: 'Google authentication required' });
  }
  next();
};

// Get user's YouTube playlists
router.get('/playlists', requireGoogleAuth, async (req, res) => {
  try {
    const youtubeService = new YouTubeService(req.session.googleUser.accessToken);
    const playlists = await youtubeService.getUserPlaylists();
    
    res.json(playlists);
  } catch (error) {
    console.error('Error fetching YouTube playlists:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create a new YouTube playlist
router.post('/playlist', requireGoogleAuth, async (req, res) => {
  try {
    const { title, description } = req.body;
    
    if (!title) {
      return res.status(400).json({ error: 'Playlist title is required' });
    }

    const youtubeService = new YouTubeService(req.session.googleUser.accessToken);
    const playlist = await youtubeService.createPlaylist(title, description);
    
    res.json(playlist);
  } catch (error) {
    console.error('Error creating YouTube playlist:', error);
    res.status(500).json({ error: error.message });
  }
});

// Search for YouTube videos
router.get('/search', requireGoogleAuth, async (req, res) => {
  try {
    const { q, maxResults = 5 } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const youtubeService = new YouTubeService(req.session.googleUser.accessToken);
    const videos = await youtubeService.searchVideos(q, parseInt(maxResults));
    
    res.json(videos);
  } catch (error) {
    console.error('Error searching YouTube videos:', error);
    res.status(500).json({ error: error.message });
  }
});

// Add video to playlist
router.post('/playlist/:playlistId/video', requireGoogleAuth, async (req, res) => {
  try {
    const { playlistId } = req.params;
    const { videoId } = req.body;
    
    if (!videoId) {
      return res.status(400).json({ error: 'Video ID is required' });
    }

    const youtubeService = new YouTubeService(req.session.googleUser.accessToken);
    const result = await youtubeService.addVideoToPlaylist(playlistId, videoId);
    
    res.json(result);
  } catch (error) {
    console.error('Error adding video to playlist:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get playlist items
router.get('/playlist/:playlistId/items', requireGoogleAuth, async (req, res) => {
  try {
    const { playlistId } = req.params;
    const { maxResults = 50 } = req.query;

    const youtubeService = new YouTubeService(req.session.googleUser.accessToken);
    const items = await youtubeService.getPlaylistItems(playlistId, parseInt(maxResults));
    
    res.json(items);
  } catch (error) {
    console.error('Error fetching playlist items:', error);
    res.status(500).json({ error: error.message });
  }
});

// Find best match for a track
router.post('/find-match', requireGoogleAuth, async (req, res) => {
  try {
    const { track } = req.body;
    
    if (!track || !track.name || !track.artists) {
      return res.status(400).json({ error: 'Track with name and artists is required' });
    }

    const youtubeService = new YouTubeService(req.session.googleUser.accessToken);
    const match = await youtubeService.findBestMatch(track);
    
    res.json(match);
  } catch (error) {
    console.error('Error finding video match:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
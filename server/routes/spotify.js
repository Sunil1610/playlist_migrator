const express = require('express');
const SpotifyService = require('../services/spotifyService');
const router = express.Router();

// Middleware to check Spotify authentication
const requireSpotifyAuth = (req, res, next) => {
  if (!req.session.spotifyUser) {
    return res.status(401).json({ error: 'Spotify authentication required' });
  }
  next();
};

// Get user's playlists
router.get('/playlists', requireSpotifyAuth, async (req, res) => {
  try {
    const spotifyService = new SpotifyService(req.session.spotifyUser.accessToken);
    const playlists = await spotifyService.getAllUserPlaylists();
    
    // Filter and format playlists
    const formattedPlaylists = playlists.map(playlist => ({
      id: playlist.id,
      name: playlist.name,
      description: playlist.description,
      tracks: {
        total: playlist.tracks.total
      },
      images: playlist.images,
      owner: {
        display_name: playlist.owner.display_name,
        id: playlist.owner.id
      },
      public: playlist.public,
      external_urls: playlist.external_urls
    }));

    res.json(formattedPlaylists);
  } catch (error) {
    console.error('Error fetching Spotify playlists:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get specific playlist details
router.get('/playlist/:playlistId', requireSpotifyAuth, async (req, res) => {
  try {
    const { playlistId } = req.params;
    const spotifyService = new SpotifyService(req.session.spotifyUser.accessToken);
    
    const tracks = await spotifyService.getAllPlaylistTracks(playlistId);
    
    res.json({
      playlistId,
      tracks: tracks.filter(track => track.id) // Filter out null tracks
    });
  } catch (error) {
    console.error('Error fetching playlist tracks:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user profile
router.get('/profile', requireSpotifyAuth, async (req, res) => {
  try {
    const spotifyService = new SpotifyService(req.session.spotifyUser.accessToken);
    const profile = await spotifyService.getUserProfile();
    
    res.json({
      id: profile.id,
      display_name: profile.display_name,
      email: profile.email,
      followers: profile.followers,
      images: profile.images,
      country: profile.country,
      product: profile.product
    });
  } catch (error) {
    console.error('Error fetching Spotify profile:', error);
    res.status(500).json({ error: error.message });
  }
});

// Refresh Spotify token
router.post('/refresh-token', requireSpotifyAuth, async (req, res) => {
  try {
    if (!req.session.spotifyUser.refreshToken) {
      return res.status(400).json({ error: 'No refresh token available' });
    }

    const spotifyService = new SpotifyService(req.session.spotifyUser.accessToken);
    const tokenData = await spotifyService.refreshAccessToken(req.session.spotifyUser.refreshToken);
    
    // Update session with new token
    req.session.spotifyUser.accessToken = tokenData.access_token;
    if (tokenData.refresh_token) {
      req.session.spotifyUser.refreshToken = tokenData.refresh_token;
    }
    
    res.json({ message: 'Token refreshed successfully' });
  } catch (error) {
    console.error('Error refreshing Spotify token:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
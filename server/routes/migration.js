const express = require('express');
const SpotifyService = require('../services/spotifyService');
const YouTubeService = require('../services/youtubeService');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// In-memory storage for migration sessions (in production, use Redis or database)
const migrationSessions = new Map();

// Middleware to check both authentications
const requireBothAuth = (req, res, next) => {
  if (!req.session.spotifyUser) {
    return res.status(401).json({ error: 'Spotify authentication required' });
  }
  if (!req.session.googleUser) {
    return res.status(401).json({ error: 'Google authentication required' });
  }
  next();
};

// Start playlist migration
router.post('/start', requireBothAuth, async (req, res) => {
  try {
    const { spotifyPlaylistId, youtubePlaylistTitle, youtubePlaylistDescription } = req.body;
    
    if (!spotifyPlaylistId || !youtubePlaylistTitle) {
      return res.status(400).json({ 
        error: 'Spotify playlist ID and YouTube playlist title are required' 
      });
    }

    // Create migration session
    const migrationId = uuidv4();
    const migrationSession = {
      id: migrationId,
      status: 'started',
      spotifyPlaylistId,
      youtubePlaylistTitle,
      youtubePlaylistDescription: youtubePlaylistDescription || '',
      startTime: new Date(),
      progress: {
        current: 0,
        total: 0,
        successful: 0,
        failed: 0,
        currentTrack: null
      },
      results: null,
      error: null
    };

    migrationSessions.set(migrationId, migrationSession);

    // Start the migration process asynchronously
    setImmediate(() => performMigration(migrationId, req.session));

    res.json({
      migrationId,
      status: 'started',
      message: 'Migration process started'
    });

  } catch (error) {
    console.error('Error starting migration:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get migration status
router.get('/status/:migrationId', (req, res) => {
  try {
    const { migrationId } = req.params;
    const migrationSession = migrationSessions.get(migrationId);
    
    if (!migrationSession) {
      return res.status(404).json({ error: 'Migration session not found' });
    }

    res.json(migrationSession);
  } catch (error) {
    console.error('Error getting migration status:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all user's migration history
router.get('/history', (req, res) => {
  try {
    // In a real app, you'd filter by user ID from database
    const userMigrations = Array.from(migrationSessions.values())
      .filter(session => session.status === 'completed' || session.status === 'failed')
      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
      .slice(0, 10); // Last 10 migrations

    res.json(userMigrations);
  } catch (error) {
    console.error('Error getting migration history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Preview migration (get track list without creating playlist)
router.post('/preview', requireBothAuth, async (req, res) => {
  try {
    const { spotifyPlaylistId } = req.body;
    
    if (!spotifyPlaylistId) {
      return res.status(400).json({ error: 'Spotify playlist ID is required' });
    }

    const spotifyService = new SpotifyService(req.session.spotifyUser.accessToken);
    const youtubeService = new YouTubeService(req.session.googleUser.accessToken);

    // Get Spotify tracks
    const tracks = await spotifyService.getAllPlaylistTracks(spotifyPlaylistId);
    
    // Find potential matches for first few tracks (for preview)
    const previewTracks = tracks.slice(0, 5);
    const matchedTracks = [];

    for (const track of previewTracks) {
      try {
        const match = await youtubeService.findBestMatch(track);
        matchedTracks.push({
          spotifyTrack: track,
          youtubeMatch: match,
          hasMatch: !!match
        });
      } catch (error) {
        matchedTracks.push({
          spotifyTrack: track,
          youtubeMatch: null,
          hasMatch: false,
          error: error.message
        });
      }
    }

    res.json({
      totalTracks: tracks.length,
      previewMatches: matchedTracks,
      estimatedMatchRate: matchedTracks.filter(t => t.hasMatch).length / matchedTracks.length
    });

  } catch (error) {
    console.error('Error previewing migration:', error);
    res.status(500).json({ error: error.message });
  }
});

// Cancel migration
router.post('/cancel/:migrationId', (req, res) => {
  try {
    const { migrationId } = req.params;
    const migrationSession = migrationSessions.get(migrationId);
    
    if (!migrationSession) {
      return res.status(404).json({ error: 'Migration session not found' });
    }

    if (migrationSession.status === 'completed' || migrationSession.status === 'failed') {
      return res.status(400).json({ error: 'Cannot cancel completed migration' });
    }

    migrationSession.status = 'cancelled';
    migrationSession.endTime = new Date();

    res.json({ message: 'Migration cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling migration:', error);
    res.status(500).json({ error: error.message });
  }
});

// Perform the actual migration (async function)
async function performMigration(migrationId, session) {
  const migrationSession = migrationSessions.get(migrationId);
  if (!migrationSession) return;

  try {
    migrationSession.status = 'fetching_tracks';
    
    // Initialize services
    const spotifyService = new SpotifyService(session.spotifyUser.accessToken);
    const youtubeService = new YouTubeService(session.googleUser.accessToken);

    // Get Spotify tracks
    const tracks = await spotifyService.getAllPlaylistTracks(migrationSession.spotifyPlaylistId);
    migrationSession.progress.total = tracks.length;

    if (tracks.length === 0) {
      throw new Error('No tracks found in Spotify playlist');
    }

    migrationSession.status = 'creating_playlist';

    // Create YouTube playlist
    const youtubePlaylist = await youtubeService.createPlaylist(
      migrationSession.youtubePlaylistTitle,
      migrationSession.youtubePlaylistDescription
    );

    migrationSession.youtubePlaylistId = youtubePlaylist.playlistId;
    migrationSession.youtubePlaylistUrl = youtubePlaylist.url;
    migrationSession.status = 'migrating_tracks';

    // Migrate tracks with progress tracking
    const results = await youtubeService.batchAddToPlaylist(
      youtubePlaylist.playlistId,
      tracks,
      (progress) => {
        migrationSession.progress = progress;
      }
    );

    // Complete migration
    migrationSession.status = 'completed';
    migrationSession.endTime = new Date();
    migrationSession.results = results;

  } catch (error) {
    console.error(`Migration ${migrationId} failed:`, error);
    migrationSession.status = 'failed';
    migrationSession.endTime = new Date();
    migrationSession.error = error.message;
  }
}

module.exports = router;
import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  CircularProgress,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { MusicNote, PlaylistPlay, Visibility } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { SpotifyPlaylist, MigrationPreview } from '../types';
import { spotifyAPI, migrationAPI } from '../services/api';

const Dashboard: React.FC = () => {
  const { authStatus } = useAuth();
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState<SpotifyPlaylist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlaylist, setSelectedPlaylist] = useState<SpotifyPlaylist | null>(null);
  const [previewDialog, setPreviewDialog] = useState(false);
  const [preview, setPreview] = useState<MigrationPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [migrationDialog, setMigrationDialog] = useState(false);
  const [youtubeTitle, setYoutubeTitle] = useState('');
  const [youtubeDescription, setYoutubeDescription] = useState('');

  useEffect(() => {
    if (!authStatus?.spotify.authenticated || !authStatus?.google.authenticated) {
      navigate('/');
      return;
    }

    fetchPlaylists();
  }, [authStatus, navigate]);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await spotifyAPI.getPlaylists();
      setPlaylists(data);
    } catch (error: any) {
      console.error('Failed to fetch playlists:', error);
      setError(error.response?.data?.error || 'Failed to fetch playlists');
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewMigration = async (playlist: SpotifyPlaylist) => {
    setSelectedPlaylist(playlist);
    setPreviewDialog(true);
    setPreviewLoading(true);
    setPreview(null);

    try {
      const previewData = await migrationAPI.previewMigration(playlist.id);
      setPreview(previewData);
    } catch (error: any) {
      console.error('Failed to preview migration:', error);
      setError(error.response?.data?.error || 'Failed to preview migration');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleStartMigration = () => {
    setPreviewDialog(false);
    setMigrationDialog(true);
    setYoutubeTitle(selectedPlaylist?.name || '');
    setYoutubeDescription(`Migrated from Spotify playlist: ${selectedPlaylist?.name}`);
  };

  const handleConfirmMigration = async () => {
    if (!selectedPlaylist || !youtubeTitle.trim()) return;

    try {
      const result = await migrationAPI.startMigration(
        selectedPlaylist.id,
        youtubeTitle.trim(),
        youtubeDescription.trim()
      );

      setMigrationDialog(false);
      navigate('/migration', { state: { migrationId: result.migrationId } });
    } catch (error: any) {
      console.error('Failed to start migration:', error);
      setError(error.response?.data?.error || 'Failed to start migration');
    }
  };

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const hours = Math.floor(minutes / 60);
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
        <Button onClick={fetchPlaylists} sx={{ ml: 2 }}>
          Retry
        </Button>
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Your Spotify Playlists
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Select a playlist to migrate to YouTube. Click "Preview" to see how well tracks will match.
      </Typography>

      {playlists.length === 0 ? (
        <Alert severity="info">
          No playlists found. Make sure you have playlists in your Spotify account.
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {playlists.map((playlist) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={playlist.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={playlist.images[0]?.url || '/placeholder-playlist.jpg'}
                  alt={playlist.name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="h2" gutterBottom noWrap>
                    {playlist.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    by {playlist.owner.display_name}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                    <Chip
                      icon={<MusicNote />}
                      label={`${playlist.tracks.total} tracks`}
                      size="small"
                      variant="outlined"
                    />
                    {playlist.public && (
                      <Chip label="Public" size="small" color="primary" />
                    )}
                  </Box>
                  {playlist.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {playlist.description.length > 100
                        ? `${playlist.description.substring(0, 100)}...`
                        : playlist.description}
                    </Typography>
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    startIcon={<Visibility />}
                    onClick={() => handlePreviewMigration(playlist)}
                  >
                    Preview
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<PlaylistPlay />}
                    onClick={() => handlePreviewMigration(playlist)}
                  >
                    Migrate
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Preview Dialog */}
      <Dialog open={previewDialog} onClose={() => setPreviewDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Migration Preview: {selectedPlaylist?.name}
        </DialogTitle>
        <DialogContent>
          {previewLoading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          ) : preview ? (
            <Box>
              <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  <strong>Total tracks:</strong> {preview.totalTracks}
                  <br />
                  <strong>Estimated match rate:</strong> {Math.round(preview.estimatedMatchRate * 100)}%
                  <br />
                  This is based on a sample of the first 5 tracks. Actual results may vary.
                </Typography>
              </Alert>

              <Typography variant="h6" gutterBottom>
                Sample Matches:
              </Typography>
              {preview.previewMatches.map((match, index) => (
                <Box key={index} sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    {match.spotifyTrack.name} - {match.spotifyTrack.artists.join(', ')}
                  </Typography>
                  {match.hasMatch && match.youtubeMatch ? (
                    <Typography variant="body2" color="success.main">
                      ✓ Found: {match.youtubeMatch.title} by {match.youtubeMatch.channelTitle}
                    </Typography>
                  ) : (
                    <Typography variant="body2" color="error.main">
                      ✗ {match.error || 'No match found'}
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewDialog(false)}>
            Cancel
          </Button>
          {preview && (
            <Button variant="contained" onClick={handleStartMigration}>
              Start Migration
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Migration Setup Dialog */}
      <Dialog open={migrationDialog} onClose={() => setMigrationDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Set Up YouTube Playlist
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="YouTube Playlist Title"
            fullWidth
            variant="outlined"
            value={youtubeTitle}
            onChange={(e) => setYoutubeTitle(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description (Optional)"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={youtubeDescription}
            onChange={(e) => setYoutubeDescription(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMigrationDialog(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmMigration}
            disabled={!youtubeTitle.trim()}
          >
            Start Migration
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Dashboard;
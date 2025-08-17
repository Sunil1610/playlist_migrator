import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  LinearProgress,
  Card,
  CardContent,
  Alert,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Paper,
  Divider,
} from '@mui/material';
import {
  CheckCircle,
  Error,
  MusicNote,
  VideoLibrary,
  Cancel,
  OpenInNew,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { MigrationSession } from '../types';
import { migrationAPI } from '../services/api';

const Migration: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [migrationSession, setMigrationSession] = useState<MigrationSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const migrationId = location.state?.migrationId;

  useEffect(() => {
    if (!migrationId) {
      navigate('/dashboard');
      return;
    }

    fetchMigrationStatus();
    const interval = setInterval(fetchMigrationStatus, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [migrationId, navigate]);

  const fetchMigrationStatus = async () => {
    try {
      const session = await migrationAPI.getMigrationStatus(migrationId);
      setMigrationSession(session);
      setLoading(false);

      // Stop polling if migration is complete
      if (session.status === 'completed' || session.status === 'failed' || session.status === 'cancelled') {
        // Don't clear interval here as useEffect cleanup will handle it
      }
    } catch (error: any) {
      console.error('Failed to fetch migration status:', error);
      setError(error.response?.data?.error || 'Failed to fetch migration status');
      setLoading(false);
    }
  };

  const handleCancelMigration = async () => {
    if (!migrationSession || migrationSession.status === 'completed' || migrationSession.status === 'failed') {
      return;
    }

    try {
      await migrationAPI.cancelMigration(migrationSession.id);
      fetchMigrationStatus(); // Refresh status
    } catch (error: any) {
      console.error('Failed to cancel migration:', error);
      setError(error.response?.data?.error || 'Failed to cancel migration');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'failed':
      case 'cancelled':
        return 'error';
      case 'migrating_tracks':
        return 'primary';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'started':
        return 'Starting migration...';
      case 'fetching_tracks':
        return 'Fetching Spotify tracks...';
      case 'creating_playlist':
        return 'Creating YouTube playlist...';
      case 'migrating_tracks':
        return 'Migrating tracks...';
      case 'completed':
        return 'Migration completed!';
      case 'failed':
        return 'Migration failed';
      case 'cancelled':
        return 'Migration cancelled';
      default:
        return status;
    }
  };

  const calculateProgress = () => {
    if (!migrationSession?.progress.total) return 0;
    return (migrationSession.progress.current / migrationSession.progress.total) * 100;
  };

  if (loading && !migrationSession) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading migration status...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
        <Button onClick={() => navigate('/dashboard')} sx={{ ml: 2 }}>
          Back to Dashboard
        </Button>
      </Alert>
    );
  }

  if (!migrationSession) {
    return (
      <Alert severity="warning" sx={{ mb: 3 }}>
        Migration session not found.
        <Button onClick={() => navigate('/dashboard')} sx={{ ml: 2 }}>
          Back to Dashboard
        </Button>
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Playlist Migration
      </Typography>

      {/* Status Overview */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              {migrationSession.youtubePlaylistTitle}
            </Typography>
            <Chip
              label={getStatusText(migrationSession.status)}
              color={getStatusColor(migrationSession.status) as any}
              variant="filled"
            />
          </Box>

          {migrationSession.status === 'migrating_tracks' && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">
                  Progress: {migrationSession.progress.current} of {migrationSession.progress.total}
                </Typography>
                <Typography variant="body2">
                  {Math.round(calculateProgress())}%
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={calculateProgress()} />
              {migrationSession.progress.currentTrack && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Currently processing: {migrationSession.progress.currentTrack}
                </Typography>
              )}
            </Box>
          )}

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Started: {new Date(migrationSession.startTime).toLocaleString()}
            </Typography>
            {migrationSession.endTime && (
              <Typography variant="body2" color="text.secondary">
                Ended: {new Date(migrationSession.endTime).toLocaleString()}
              </Typography>
            )}
          </Box>

          {/* Action Buttons */}
          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            {migrationSession.status !== 'completed' && 
             migrationSession.status !== 'failed' && 
             migrationSession.status !== 'cancelled' && (
              <Button
                variant="outlined"
                color="error"
                startIcon={<Cancel />}
                onClick={handleCancelMigration}
              >
                Cancel Migration
              </Button>
            )}

            {migrationSession.status === 'completed' && migrationSession.youtubePlaylistUrl && (
              <Button
                variant="contained"
                color="error"
                startIcon={<VideoLibrary />}
                endIcon={<OpenInNew />}
                href={migrationSession.youtubePlaylistUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open YouTube Playlist
              </Button>
            )}

            <Button
              variant="outlined"
              onClick={() => navigate('/dashboard')}
            >
              Back to Dashboard
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Progress Stats */}
      {migrationSession.progress.total > 0 && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Migration Statistics
          </Typography>
          <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <Box>
              <Typography variant="h4" color="primary">
                {migrationSession.progress.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Tracks
              </Typography>
            </Box>
            <Box>
              <Typography variant="h4" color="success.main">
                {migrationSession.progress.successful}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Successful
              </Typography>
            </Box>
            <Box>
              <Typography variant="h4" color="error.main">
                {migrationSession.progress.failed}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Failed
              </Typography>
            </Box>
            {migrationSession.progress.total > 0 && (
              <Box>
                <Typography variant="h4" color="info.main">
                  {Math.round((migrationSession.progress.successful / migrationSession.progress.total) * 100)}%
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Success Rate
                </Typography>
              </Box>
            )}
          </Box>
        </Paper>
      )}

      {/* Results */}
      {migrationSession.results && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Migration Results
            </Typography>
            
            <Alert 
              severity={migrationSession.status === 'completed' ? 'success' : 'error'} 
              sx={{ mb: 2 }}
            >
              {migrationSession.status === 'completed' 
                ? `Successfully migrated ${migrationSession.results.successful} out of ${migrationSession.results.total} tracks.`
                : `Migration failed: ${migrationSession.error}`
              }
            </Alert>

            {migrationSession.results.errors.length > 0 && (
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Failed Tracks ({migrationSession.results.errors.length}):
                </Typography>
                <List dense>
                  {migrationSession.results.errors.slice(0, 10).map((error, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Error color="error" />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${error.track} - ${error.artist}`}
                        secondary={error.error}
                      />
                    </ListItem>
                  ))}
                </List>
                {migrationSession.results.errors.length > 10 && (
                  <Typography variant="body2" color="text.secondary">
                    ... and {migrationSession.results.errors.length - 10} more
                  </Typography>
                )}
              </Box>
            )}
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {migrationSession.error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {migrationSession.error}
        </Alert>
      )}
    </Box>
  );
};

export default Migration;
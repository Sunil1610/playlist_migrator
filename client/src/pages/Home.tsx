import React from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Container,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  MusicNote,
  VideoLibrary,
  SwapHoriz,
  CheckCircle,
  Speed,
  Security,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Home: React.FC = () => {
  const { authStatus, loginSpotify, loginGoogle } = useAuth();
  const navigate = useNavigate();

  const isFullyAuthenticated = authStatus?.spotify.authenticated && authStatus?.google.authenticated;

  const handleGetStarted = () => {
    if (isFullyAuthenticated) {
      navigate('/dashboard');
    } else {
      // Scroll to authentication section
      document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const features = [
    {
      icon: <SwapHoriz color="primary" />,
      title: 'Easy Migration',
      description: 'Transfer your playlists from Spotify to YouTube with just a few clicks.',
    },
    {
      icon: <Speed color="primary" />,
      title: 'Smart Matching',
      description: 'Advanced algorithm finds the best matching videos for your tracks.',
    },
    {
      icon: <Security color="primary" />,
      title: 'Secure & Private',
      description: 'Your data is secure. We only access what\'s needed for the migration.',
    },
  ];

  const steps = [
    'Connect your Spotify account',
    'Connect your YouTube account',
    'Select a Spotify playlist to migrate',
    'Review the migration preview',
    'Start the migration process',
    'Enjoy your new YouTube playlist!',
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h2" component="h1" gutterBottom>
          Migrate Your Music
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          Seamlessly transfer your Spotify playlists to YouTube Music
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={handleGetStarted}
          sx={{ mt: 2, px: 4, py: 1.5 }}
        >
          {isFullyAuthenticated ? 'Go to Dashboard' : 'Get Started'}
        </Button>
      </Box>

      {/* Features Section */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        {features.map((feature, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Card sx={{ height: '100%', textAlign: 'center' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                <Typography variant="h6" gutterBottom>
                  {feature.title}
                </Typography>
                <Typography color="text.secondary">
                  {feature.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* How it Works Section */}
      <Paper sx={{ p: 4, mb: 6 }}>
        <Typography variant="h4" component="h2" gutterBottom textAlign="center">
          How It Works
        </Typography>
        <List>
          {steps.map((step, index) => (
            <ListItem key={index}>
              <ListItemIcon>
                <CheckCircle color="primary" />
              </ListItemIcon>
              <ListItemText
                primary={`${index + 1}. ${step}`}
                primaryTypographyProps={{ variant: 'body1' }}
              />
            </ListItem>
          ))}
        </List>
      </Paper>

      {/* Authentication Section */}
      <Box id="auth-section" sx={{ textAlign: 'center' }}>
        <Typography variant="h4" component="h2" gutterBottom>
          Connect Your Accounts
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          You need to connect both Spotify and YouTube to start migrating playlists.
        </Typography>

        <Grid container spacing={3} justifyContent="center" sx={{ mt: 2 }}>
          {/* Spotify Authentication */}
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                border: authStatus?.spotify.authenticated ? 2 : 1,
                borderColor: authStatus?.spotify.authenticated ? 'success.main' : 'divider',
              }}
            >
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
                <MusicNote sx={{ fontSize: 48, color: '#1db954', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Spotify
                </Typography>
                {authStatus?.spotify.authenticated ? (
                  <Box>
                    <Typography color="success.main" gutterBottom>
                      ✓ Connected
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {authStatus.spotify.user?.displayName}
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Not connected
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={loginSpotify}
                      sx={{ backgroundColor: '#1db954', '&:hover': { backgroundColor: '#1ed760' } }}
                    >
                      Connect Spotify
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* YouTube Authentication */}
          <Grid item xs={12} sm={6} md={4}>
            <Card
              sx={{
                border: authStatus?.google.authenticated ? 2 : 1,
                borderColor: authStatus?.google.authenticated ? 'error.main' : 'divider',
              }}
            >
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
                <VideoLibrary sx={{ fontSize: 48, color: '#ff0000', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  YouTube
                </Typography>
                {authStatus?.google.authenticated ? (
                  <Box>
                    <Typography color="error.main" gutterBottom>
                      ✓ Connected
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {authStatus.google.user?.displayName}
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Not connected
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={loginGoogle}
                      sx={{ backgroundColor: '#ff0000', '&:hover': { backgroundColor: '#cc0000' } }}
                    >
                      Connect YouTube
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {isFullyAuthenticated && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" color="success.main" gutterBottom>
              🎉 You're all set!
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/dashboard')}
              sx={{ mt: 1 }}
            >
              Start Migrating Playlists
            </Button>
          </Box>
        )}
      </Box>

      <Divider sx={{ my: 6 }} />

      {/* Footer */}
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="body2" color="text.secondary">
          Your privacy is important to us. We only access the minimum required permissions
          to migrate your playlists and don't store your personal data.
        </Typography>
      </Box>
    </Container>
  );
};

export default Home;
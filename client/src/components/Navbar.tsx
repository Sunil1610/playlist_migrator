import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Menu, MenuItem, Avatar, Chip } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { AccountCircle, MusicNote, VideoLibrary, Logout } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { authStatus, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    await logout();
    handleClose();
    navigate('/');
  };

  const isAuthenticated = authStatus?.spotify.authenticated && authStatus?.google.authenticated;

  return (
    <AppBar position="static" color="default" elevation={1}>
      <Toolbar>
        <MusicNote sx={{ mr: 2 }} />
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
            Playlist Migrator
          </Link>
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Authentication Status Chips */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip
              icon={<MusicNote />}
              label="Spotify"
              color={authStatus?.spotify.authenticated ? 'success' : 'default'}
              variant={authStatus?.spotify.authenticated ? 'filled' : 'outlined'}
              size="small"
            />
            <Chip
              icon={<VideoLibrary />}
              label="YouTube"
              color={authStatus?.google.authenticated ? 'error' : 'default'}
              variant={authStatus?.google.authenticated ? 'filled' : 'outlined'}
              size="small"
            />
          </Box>

          {/* Navigation Links */}
          {isAuthenticated && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button color="inherit" component={Link} to="/dashboard">
                Dashboard
              </Button>
              <Button color="inherit" component={Link} to="/history">
                History
              </Button>
            </Box>
          )}

          {/* User Menu */}
          {(authStatus?.spotify.authenticated || authStatus?.google.authenticated) && (
            <div>
              <IconButton
                size="large"
                aria-label="account of current user"
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleMenu}
                color="inherit"
              >
                <Avatar sx={{ width: 32, height: 32 }}>
                  <AccountCircle />
                </Avatar>
              </IconButton>
              <Menu
                id="menu-appbar"
                anchorEl={anchorEl}
                anchorOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                keepMounted
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                open={Boolean(anchorEl)}
                onClose={handleClose}
              >
                {authStatus?.spotify.user && (
                  <MenuItem disabled>
                    <Typography variant="body2" color="text.secondary">
                      Spotify: {authStatus.spotify.user.displayName}
                    </Typography>
                  </MenuItem>
                )}
                {authStatus?.google.user && (
                  <MenuItem disabled>
                    <Typography variant="body2" color="text.secondary">
                      YouTube: {authStatus.google.user.displayName}
                    </Typography>
                  </MenuItem>
                )}
                <MenuItem onClick={handleLogout}>
                  <Logout sx={{ mr: 1 }} />
                  Logout
                </MenuItem>
              </Menu>
            </div>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
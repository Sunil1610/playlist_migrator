const express = require('express');
const passport = require('passport');
const router = express.Router();

// Spotify authentication routes
router.get('/spotify', passport.authenticate('spotify', {
  scope: ['user-read-private', 'user-read-email', 'playlist-read-private', 'playlist-read-collaborative']
}));

router.get('/spotify/callback',
  passport.authenticate('spotify', { failureRedirect: `${process.env.CLIENT_URL}/login?error=spotify_auth_failed` }),
  (req, res) => {
    // Store Spotify user data in session
    req.session.spotifyUser = req.user;
    res.redirect(`${process.env.CLIENT_URL}/dashboard?spotify=connected`);
  }
);

// Google/YouTube authentication routes
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email', 'https://www.googleapis.com/auth/youtube']
}));

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login?error=google_auth_failed` }),
  (req, res) => {
    // Store Google user data in session
    req.session.googleUser = req.user;
    res.redirect(`${process.env.CLIENT_URL}/dashboard?youtube=connected`);
  }
);

// Check authentication status
router.get('/status', (req, res) => {
  res.json({
    spotify: {
      authenticated: !!req.session.spotifyUser,
      user: req.session.spotifyUser ? {
        id: req.session.spotifyUser.id,
        displayName: req.session.spotifyUser.displayName,
        email: req.session.spotifyUser.email
      } : null
    },
    google: {
      authenticated: !!req.session.googleUser,
      user: req.session.googleUser ? {
        id: req.session.googleUser.id,
        displayName: req.session.googleUser.displayName,
        email: req.session.googleUser.email
      } : null
    }
  });
});

// Logout routes
router.post('/logout/spotify', (req, res) => {
  req.session.spotifyUser = null;
  res.json({ message: 'Spotify logout successful' });
});

router.post('/logout/google', (req, res) => {
  req.session.googleUser = null;
  res.json({ message: 'Google logout successful' });
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Could not log out' });
    }
    res.json({ message: 'Logout successful' });
  });
});

module.exports = router;
# Playlist Migrator

A modern web application that allows you to seamlessly migrate your Spotify playlists to YouTube Music. Built with React, Node.js, and integrates with both Spotify and YouTube APIs.

## Features

- 🎵 **Easy Authentication** - Secure OAuth2 integration with Spotify and YouTube
- 🔄 **Smart Matching** - Advanced algorithm to find the best YouTube videos for your Spotify tracks
- 📊 **Real-time Progress** - Live updates during migration with detailed progress tracking
- 📈 **Migration History** - Keep track of all your past migrations with success rates
- 🎨 **Modern UI** - Beautiful, responsive interface built with Material-UI
- 🔒 **Privacy First** - Your data stays secure, minimal permissions required

## Screenshots

![Home Page](docs/home.png)
![Dashboard](docs/dashboard.png)
![Migration Progress](docs/migration.png)

## Tech Stack

### Backend
- **Node.js** with Express.js
- **Passport.js** for OAuth2 authentication
- **Spotify Web API** for playlist and track data
- **YouTube Data API v3** for playlist creation and video search
- **Session-based authentication** with express-session

### Frontend
- **React 18** with TypeScript
- **Material-UI (MUI)** for UI components
- **React Router** for navigation
- **Axios** for API communication
- **Context API** for state management

## Prerequisites

Before setting up the application, you need to obtain API credentials:

### 1. Spotify API Setup
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Note down your `Client ID` and `Client Secret`
4. Add `http://localhost:5000/auth/spotify/callback` to Redirect URIs

### 2. YouTube API Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **YouTube Data API v3**
4. Create credentials (OAuth 2.0 Client ID)
5. Add `http://localhost:5000/auth/google/callback` to authorized redirect URIs
6. Note down your `Client ID` and `Client Secret`

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd playlist-migrator
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   ```bash
   cp server/.env.example server/.env
   ```

4. **Configure your `.env` file**
   ```env
   # Spotify API Credentials
   SPOTIFY_CLIENT_ID=your_spotify_client_id
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret

   # YouTube/Google API Credentials  
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret

   # Server Configuration
   PORT=5000
   SESSION_SECRET=your_random_session_secret
   CLIENT_URL=http://localhost:3000

   # Redirect URIs
   SPOTIFY_REDIRECT_URI=http://localhost:5000/auth/spotify/callback
   GOOGLE_REDIRECT_URI=http://localhost:5000/auth/google/callback
   ```

## Running the Application

### Development Mode
```bash
npm run dev
```
This starts both the backend server (port 5000) and frontend development server (port 3000).

### Production Mode
```bash
# Build the frontend
npm run build

# Start the production server
npm start
```

## Deployment

### Deploy to Vercel
This application is configured for easy deployment to Vercel:

```bash
# Quick deployment
./deploy-vercel.sh

# Or manually
npm run deploy
```

For detailed deployment instructions, see [DEPLOYMENT.md](DEPLOYMENT.md).

**Important**: After deploying to Vercel, you must:
1. Set environment variables in Vercel dashboard
2. Update API redirect URIs to use your Vercel URL
3. Test the authentication flow

## Usage

1. **Open your browser** and navigate to `http://localhost:3000`

2. **Connect your accounts**:
   - Click "Connect Spotify" to authorize access to your Spotify playlists
   - Click "Connect YouTube" to authorize playlist creation on YouTube

3. **Select a playlist**:
   - Browse your Spotify playlists on the dashboard
   - Click "Preview" to see how well tracks will match
   - Click "Migrate" to start the migration process

4. **Monitor progress**:
   - Watch real-time progress as tracks are matched and added
   - View detailed results including success/failure rates
   - Access your new YouTube playlist directly

5. **View history**:
   - Check the History page to see all past migrations
   - Track success rates and access migrated playlists

## API Endpoints

### Authentication
- `GET /auth/spotify` - Initiate Spotify OAuth
- `GET /auth/google` - Initiate Google OAuth
- `GET /auth/status` - Check authentication status
- `POST /auth/logout` - Logout from all services

### Spotify Integration
- `GET /api/spotify/playlists` - Get user's playlists
- `GET /api/spotify/playlist/:id` - Get playlist tracks

### YouTube Integration
- `GET /api/youtube/playlists` - Get user's YouTube playlists
- `POST /api/youtube/playlist` - Create new playlist
- `GET /api/youtube/search` - Search for videos

### Migration
- `POST /api/migration/start` - Start playlist migration
- `GET /api/migration/status/:id` - Get migration status
- `POST /api/migration/preview` - Preview migration matches

## Configuration

### API Rate Limits
The application includes built-in rate limiting to respect API quotas:
- YouTube API: 100ms delay between requests
- Spotify API: Automatic retry with exponential backoff

### Matching Algorithm
The track matching uses a scoring system based on:
- Track name similarity (10 points)
- Artist name matches (5 points each)
- Official/music channel preference (2-3 points)
- Channel reputation indicators

## Troubleshooting

### Common Issues

1. **"Authentication failed" errors**
   - Verify your API credentials in `.env`
   - Check that redirect URIs match exactly in your API console
   - Ensure both APIs are enabled in their respective consoles

2. **"No matching videos found"**
   - Some tracks may not be available on YouTube
   - Try with more popular/mainstream playlists first
   - Check the preview to see estimated match rates

3. **Migration stops or fails**
   - Check server logs for specific error messages
   - Verify API quotas haven't been exceeded
   - Ensure stable internet connection

### Development Tips

- Use `npm run server` and `npm run client` to run services separately
- Check browser dev tools for frontend errors
- Monitor server console for backend issues
- Use the `/health` endpoint to verify server status

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Disclaimer

This application is for educational and personal use. Please respect the terms of service of both Spotify and YouTube APIs. The developers are not responsible for any misuse of the application or violation of third-party terms of service.

## Support

If you encounter any issues or have questions:
1. Check the troubleshooting section above
2. Review the server logs for error details
3. Open an issue on GitHub with detailed error information

---

**Note**: This application requires active internet connection and valid API credentials to function properly. Make sure to keep your API keys secure and never commit them to version control.

# Deploying Playlist Migrator to Vercel

This guide will walk you through deploying the Playlist Migrator application to Vercel.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **API Credentials**: You need Spotify and YouTube API credentials
3. **GitHub Repository**: Your code should be in a GitHub repository

## Step 1: Prepare API Credentials

### Spotify API Setup
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Update your app's redirect URIs to include:
   ```
   https://your-app-name.vercel.app/auth/spotify/callback
   ```

### YouTube API Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Update your OAuth 2.0 client's authorized redirect URIs:
   ```
   https://your-app-name.vercel.app/auth/google/callback
   ```

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard

1. **Import Project**:
   - Go to [vercel.com/dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Build Settings**:
   - Framework Preset: `Other`
   - Root Directory: `./` (leave empty)
   - Build Command: `npm run build` (Vercel will auto-detect)
   - Output Directory: `client/build`

3. **Set Environment Variables**:
   ```
   SPOTIFY_CLIENT_ID=your_spotify_client_id
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   SESSION_SECRET=your_random_session_secret_32_chars_min
   NODE_ENV=production
   ```

4. **Deploy**: Click "Deploy"

### Option B: Deploy via Vercel CLI

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

4. **Set Environment Variables**:
   ```bash
   vercel env add SPOTIFY_CLIENT_ID
   vercel env add SPOTIFY_CLIENT_SECRET
   vercel env add GOOGLE_CLIENT_ID
   vercel env add GOOGLE_CLIENT_SECRET
   vercel env add SESSION_SECRET
   vercel env add NODE_ENV production
   ```

5. **Redeploy with Environment Variables**:
   ```bash
   vercel --prod
   ```

## Step 3: Update API Redirect URIs

After deployment, update your API configurations:

### Spotify
- Add `https://your-app-name.vercel.app/auth/spotify/callback` to redirect URIs

### YouTube/Google
- Add `https://your-app-name.vercel.app/auth/google/callback` to authorized redirect URIs

## Step 4: Configure Custom Domain (Optional)

1. In Vercel Dashboard, go to your project
2. Go to "Settings" → "Domains"
3. Add your custom domain
4. Update API redirect URIs to use your custom domain

## Important Considerations

### Session Management
- Vercel functions are stateless, so session data is stored in cookies
- Sessions may not persist perfectly across serverless function invocations
- For production use, consider implementing a database-backed session store

### API Rate Limits
- Be aware of API quotas for both Spotify and YouTube
- The application includes built-in rate limiting to help manage this

### Cold Starts
- Serverless functions may have cold start delays
- First requests after inactivity may be slower

### Environment Variables Security
- Never commit API keys to your repository
- Use Vercel's environment variable system
- Ensure your session secret is strong (32+ characters)

## Troubleshooting

### Common Issues

1. **Authentication Fails**:
   - Verify redirect URIs match exactly (including https://)
   - Check environment variables are set correctly
   - Ensure APIs are enabled in respective consoles

2. **CORS Errors**:
   - Check that CORS is configured for your domain
   - Verify withCredentials is set to true

3. **Session Issues**:
   - Sessions may not persist due to serverless nature
   - Consider implementing database sessions for production

4. **Build Failures**:
   - Ensure all dependencies are in package.json
   - Check that build commands work locally first

### Debugging

1. **Check Function Logs**:
   - Go to Vercel Dashboard → Functions → View Function Logs

2. **Test API Endpoints**:
   - Test `/health` endpoint: `https://your-app.vercel.app/health`
   - Check authentication: `https://your-app.vercel.app/auth/status`

3. **Monitor Performance**:
   - Use Vercel Analytics to monitor performance
   - Watch for cold start issues

## Alternative Deployment Options

If Vercel doesn't meet your needs, consider:

1. **Railway**: Better for full-stack apps with persistent sessions
2. **Heroku**: Traditional platform with persistent server instances
3. **DigitalOcean App Platform**: Good balance of features and pricing
4. **AWS Elastic Beanstalk**: More complex but highly scalable

## Production Recommendations

For a production deployment, consider:

1. **Database Integration**: 
   - Add MongoDB or PostgreSQL for session storage
   - Store migration history persistently

2. **Redis for Sessions**:
   - Use Redis for session storage instead of memory

3. **Error Monitoring**:
   - Integrate Sentry or similar for error tracking

4. **Analytics**:
   - Add analytics to track usage and performance

5. **Rate Limiting**:
   - Implement proper rate limiting for your API endpoints

## Environment Variables Reference

```bash
# Required
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
SESSION_SECRET=your_session_secret_32_chars_minimum

# Optional
NODE_ENV=production
PORT=3000  # Not used in Vercel, but good to set
```

## Support

If you encounter issues:
1. Check Vercel function logs
2. Review the troubleshooting section
3. Ensure all environment variables are set correctly
4. Verify API credentials and redirect URIs
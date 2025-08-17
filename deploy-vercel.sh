#!/bin/bash

echo "🚀 Deploying Playlist Migrator to Vercel"
echo "========================================"

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "⚠️  Vercel CLI not found. Installing..."
    npm install -g vercel
fi

# Check if user is logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Please log in to Vercel:"
    vercel login
fi

echo "📦 Building application..."

# Install dependencies
echo "Installing server dependencies..."
cd server && npm install && cd ..

echo "Installing client dependencies..."
cd client && npm install && cd ..

echo "🌐 Deploying to Vercel..."
vercel --prod

echo ""
echo "✅ Deployment completed!"
echo ""
echo "📝 Don't forget to:"
echo "1. Set your environment variables in Vercel dashboard"
echo "2. Update your Spotify and YouTube API redirect URIs"
echo "3. Test your deployment at the provided URL"
echo ""
echo "For detailed instructions, see DEPLOYMENT.md"
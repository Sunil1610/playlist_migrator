#!/bin/bash

echo "🎵 Playlist Migrator Setup Script 🎵"
echo "======================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js (version 14 or higher) first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_VERSION="14.0.0"

if ! npx semver -r ">=$REQUIRED_VERSION" "$NODE_VERSION" &> /dev/null; then
    echo "❌ Node.js version $NODE_VERSION is not supported. Please upgrade to version $REQUIRED_VERSION or higher."
    exit 1
fi

echo "✅ Node.js version $NODE_VERSION detected"

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install server dependencies
echo "📦 Installing server dependencies..."
cd server && npm install && cd ..

# Install client dependencies
echo "📦 Installing client dependencies..."
cd client && npm install && cd ..

# Create .env file if it doesn't exist
if [ ! -f "server/.env" ]; then
    echo "⚙️ Creating environment configuration file..."
    cp server/.env.example server/.env
    echo "📝 Please edit server/.env with your API credentials before running the application."
else
    echo "⚙️ Environment file already exists."
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Edit server/.env with your Spotify and YouTube API credentials"
echo "2. Run 'npm run dev' to start the application in development mode"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "For detailed setup instructions, see the README.md file."
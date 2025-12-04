#!/bin/bash

# Prepare Release Script
# This script builds the extension and prepares it for release

set -e

echo "🚀 Preparing release..."

# Build the extension
echo "📦 Building extension..."
npm run build

# Check if dist exists
if [ ! -d "dist" ]; then
    echo "❌ Error: dist folder not found"
    exit 1
fi

echo "✅ Build complete!"
echo ""
echo "📋 Next steps:"
echo "1. Test the extension by loading dist/ in Chrome"
echo "2. Verify all features work correctly"
echo "3. Commit the dist/ folder:"
echo "   git add dist/"
echo "   git commit -m 'chore: update dist for v$(node -p "require('./package.json').version")'"
echo "4. Push to GitHub:"
echo "   git push origin main"
echo ""
echo "🎉 Users can now download and install without building!"

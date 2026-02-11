#!/bin/bash

# BrandCraft Setup Script
# Automated installation and configuration

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Print colored output
print_message() {
    echo -e "${2}${1}${NC}"
}

print_header() {
    echo ""
    echo "╔═══════════════════════════════════════════════════════╗"
    echo "║                                                       ║"
    echo "║          🎨 BrandCraft Setup & Installation          ║"
    echo "║                                                       ║"
    echo "╚═══════════════════════════════════════════════════════╝"
    echo ""
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

print_header

# Step 1: Check Node.js installation
print_message "📦 Checking Node.js installation..." "$BLUE"
if command_exists node; then
    NODE_VERSION=$(node -v)
    print_message "✓ Node.js is installed: $NODE_VERSION" "$GREEN"
    
    # Check if version is >= 18
    NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
    if [ "$NODE_MAJOR" -lt 18 ]; then
        print_message "⚠ Warning: Node.js 18+ is recommended. You have v$NODE_MAJOR" "$YELLOW"
    fi
else
    print_message "✗ Node.js is not installed" "$RED"
    print_message "Please install Node.js 18+ from https://nodejs.org" "$YELLOW"
    exit 1
fi

# Step 2: Check npm installation
print_message "📦 Checking npm installation..." "$BLUE"
if command_exists npm; then
    NPM_VERSION=$(npm -v)
    print_message "✓ npm is installed: v$NPM_VERSION" "$GREEN"
else
    print_message "✗ npm is not installed" "$RED"
    exit 1
fi

# Step 3: Install dependencies
print_message "📦 Installing dependencies..." "$BLUE"
npm install
if [ $? -eq 0 ]; then
    print_message "✓ Dependencies installed successfully" "$GREEN"
else
    print_message "✗ Failed to install dependencies" "$RED"
    exit 1
fi

# Step 4: Setup environment variables
print_message "⚙️  Setting up environment configuration..." "$BLUE"
if [ ! -f .env ]; then
    cp .env.example .env
    print_message "✓ Created .env file from .env.example" "$GREEN"
    print_message "⚠ IMPORTANT: Edit .env and add your GROQ_API_KEY" "$YELLOW"
    
    # Prompt for Groq API key
    echo ""
    read -p "Do you have a Groq API key? (y/n): " HAS_KEY
    if [ "$HAS_KEY" = "y" ] || [ "$HAS_KEY" = "Y" ]; then
        read -p "Enter your Groq API key: " GROQ_KEY
        if [ ! -z "$GROQ_KEY" ]; then
            # Update .env file with the key
            if [[ "$OSTYPE" == "darwin"* ]]; then
                # macOS
                sed -i '' "s/GROQ_API_KEY=gsk_your_groq_api_key_here/GROQ_API_KEY=$GROQ_KEY/" .env
            else
                # Linux
                sed -i "s/GROQ_API_KEY=gsk_your_groq_api_key_here/GROQ_API_KEY=$GROQ_KEY/" .env
            fi
            print_message "✓ Groq API key configured" "$GREEN"
        fi
    else
        print_message "Get your free Groq API key at: https://console.groq.com" "$YELLOW"
    fi
else
    print_message "✓ .env file already exists" "$GREEN"
fi

# Step 5: Create necessary directories
print_message "📁 Creating required directories..." "$BLUE"
mkdir -p uploads logs
print_message "✓ Directories created" "$GREEN"

# Step 6: Check for optional dependencies
print_message "🔍 Checking optional tools..." "$BLUE"

if command_exists docker; then
    print_message "✓ Docker is installed" "$GREEN"
else
    print_message "○ Docker not found (optional for containerized deployment)" "$YELLOW"
fi

if command_exists git; then
    print_message "✓ Git is installed" "$GREEN"
else
    print_message "○ Git not found (optional for version control)" "$YELLOW"
fi

# Step 7: Final instructions
echo ""
print_message "╔═══════════════════════════════════════════════════════╗" "$GREEN"
print_message "║                                                       ║" "$GREEN"
print_message "║          ✨ Setup Complete!                           ║" "$GREEN"
print_message "║                                                       ║" "$GREEN"
print_message "╚═══════════════════════════════════════════════════════╝" "$GREEN"
echo ""

print_message "Next steps:" "$BLUE"
echo ""
echo "  1. Make sure your GROQ_API_KEY is set in .env file"
echo "  2. Start the development server:"
echo ""
echo "     npm run dev"
echo ""
echo "  3. Open your browser to:"
echo ""
echo "     http://localhost:3000"
echo ""
echo "  4. Start generating brands! 🎨"
echo ""

print_message "Quick Commands:" "$BLUE"
echo ""
echo "  npm start          - Start production server"
echo "  npm run dev        - Start with auto-reload"
echo "  npm test           - Run tests"
echo "  docker-compose up  - Run with Docker"
echo ""

print_message "Documentation: README.md" "$BLUE"
print_message "Support: https://github.com/yourusername/brandcraft/issues" "$BLUE"
echo ""

print_message "Happy branding! 🚀" "$GREEN"
echo ""

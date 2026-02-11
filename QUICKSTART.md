# 🚀 BrandCraft Quick Start Guide

Get your brand generated in 5 minutes!

## Prerequisites

- Node.js 18+ installed ([Download](https://nodejs.org))
- Groq API key ([Get free key](https://console.groq.com))

## Installation (3 Steps)

### Step 1: Install

```bash
npm install
```

### Step 2: Configure

```bash
cp .env.example .env
```

Edit `.env` and add your Groq API key:
```env
GROQ_API_KEY=gsk_your_actual_key_here
```

### Step 3: Run

```bash
npm start
```

Open: `http://localhost:3000`

## Using the Platform

### 1. Fill Business Details
- Describe your business idea
- Define your target audience
- Select industry
- Choose brand tone

### 2. Generate Strategy
Click "Generate Brand Strategy" to get:
- 5 brand name options
- 3 compelling taglines
- Mission & vision statements
- Marketing copy

### 3. Create Visuals
Click "Generate Visuals" to receive:
- 5-color palette
- Typography system
- Logo concept description
- Brand mockups

### 4. Download
Get your complete brand kit as a downloadable file!

## API Usage

### Generate Complete Brand

```javascript
POST http://localhost:3000/api/generate/complete-brand

{
  "businessIdea": "AI-powered fitness app",
  "targetAudience": "Busy professionals 25-40",
  "industry": "Health & Wellness",
  "brandTone": "Motivating & Energetic"
}
```

### Response

```javascript
{
  "success": true,
  "brandData": {
    "brandNames": ["FitFlow", "ActivePulse", ...],
    "taglines": ["Transform Your Routine", ...],
    "mission": "...",
    "vision": "...",
    "colorPalette": [...],
    "typography": {...},
    "marketingCopy": {...}
  }
}
```

## Common Commands

```bash
npm start              # Start production server
npm run dev            # Development with auto-reload
npm test               # Run tests

docker-compose up      # Run with Docker
docker-compose up -d   # Run in background
docker-compose down    # Stop services
```

## Deployment

### Vercel (Easiest)

```bash
vercel
# Follow prompts, add GROQ_API_KEY in dashboard
```

### Heroku

```bash
heroku create
heroku config:set GROQ_API_KEY=your_key
git push heroku main
```

### Docker

```bash
docker build -t brandcraft .
docker run -p 3000:3000 -e GROQ_API_KEY=your_key brandcraft
```

## Troubleshooting

### Issue: "API key not configured"
**Solution:** Check `.env` file has `GROQ_API_KEY=gsk_...`

### Issue: CORS errors
**Solution:** Update allowed origins in `server.js`

### Issue: Rate limit exceeded
**Solution:** Wait 15 minutes or upgrade Groq plan

### Issue: Poor generation quality
**Solution:** 
- Be more specific in business description
- Try different brand tones
- Use regenerate button

## Getting Help

- 📖 Full documentation: `README.md`
- 🔧 Technical guide: `IMPLEMENTATION_GUIDE.md`
- 🐛 Report issues: GitHub Issues
- 💬 Community: Discord (link in README)

## Features Overview

✅ **Brand Name Generation** - AI-powered creative naming
✅ **Tagline Creation** - Memorable slogans
✅ **Mission & Vision** - Strategic statements
✅ **Color Palette** - Harmonious color schemes
✅ **Typography** - Professional font pairings
✅ **Logo Concepts** - Detailed visual descriptions
✅ **Marketing Copy** - Ready-to-use content
✅ **Brand Kit Download** - Complete package
✅ **Unlimited Regeneration** - Refine until perfect

## Business Impact

- **90% cost savings** vs traditional agencies
- **5-minute delivery** vs weeks/months
- **$0-50 cost** vs $20,000-100,000
- **Unlimited revisions** vs limited rounds

## Next Steps

1. Read full documentation in `README.md`
2. Review implementation details in `IMPLEMENTATION_GUIDE.md`
3. Customize the platform for your needs
4. Deploy to production
5. Start generating brands!

---

**Built with ❤️ using Groq API**

*Empowering entrepreneurs worldwide to build amazing brands*

// BrandCraft Backend API Server
// Built with Express.js and Groq API integration

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Serve the main HTML file at root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'brandcraft.html'));
});

// File upload configuration
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

// ==================== GROQ API INTEGRATION ====================

/**
 * Call Groq API for text generation
 * @param {string} prompt - User prompt
 * @param {string} systemPrompt - System context
 * @param {number} temperature - Creativity level (0-1)
 */
async function callGroqAPI(prompt, systemPrompt = "You are a professional brand strategist.", temperature = 0.8) {
    const GROQ_API_KEY = process.env.GROQ_API_KEY;
    
    if (!GROQ_API_KEY) {
        throw new Error('GROQ_API_KEY not configured');
    }

    try {
        const response = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: 'llama-3.3-70b-versatile', // Fast and powerful model
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: prompt }
                ],
                temperature,
                max_tokens: 2000,
                top_p: 0.9
            },
            {
                headers: {
                    'Authorization': `Bearer ${GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data.choices[0].message.content;
    } catch (error) {
        console.error('Groq API Error:', error.response?.data || error.message);
        throw new Error('Failed to generate content with AI');
    }
}

// ==================== BRAND GENERATION ENDPOINTS ====================

/**
 * Generate brand names
 * POST /api/generate/names
 */
app.post('/api/generate/names', async (req, res) => {
    try {
        const { businessIdea, targetAudience, industry, brandTone } = req.body;

        const prompt = `Generate 5 creative, memorable, and unique brand names for this business.

Business Description: ${businessIdea}
Target Audience: ${targetAudience}
Industry: ${industry}
Brand Tone: ${brandTone}

Requirements:
- Names should be short (1-3 words)
- Easy to pronounce and remember
- Relevant to the business concept
- Available as domain names (prefer .com friendly names)
- Unique and distinctive

Provide ONLY the 5 brand names, one per line, with no numbering or explanations.`;

        const systemPrompt = "You are an expert brand naming consultant with 20 years of experience creating memorable brand names for Fortune 500 companies.";
        
        const response = await callGroqAPI(prompt, systemPrompt, 0.9);
        const brandNames = response.trim().split('\n')
            .map(name => name.trim())
            .filter(name => name.length > 0)
            .slice(0, 5);

        res.json({
            success: true,
            brandNames
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Generate taglines
 * POST /api/generate/taglines
 */
app.post('/api/generate/taglines', async (req, res) => {
    try {
        const { businessIdea, brandName, brandTone } = req.body;

        const prompt = `Create 3 compelling taglines for this brand:

Brand Name: ${brandName}
Business: ${businessIdea}
Brand Tone: ${brandTone}

Requirements:
- Each tagline should be concise (3-7 words)
- Memorable and impactful
- Capture the brand essence
- Emotionally resonant with target audience

Provide ONLY the 3 taglines, one per line.`;

        const systemPrompt = "You are a creative copywriter specializing in brand messaging and tagline development.";
        
        const response = await callGroqAPI(prompt, systemPrompt, 0.85);
        const taglines = response.trim().split('\n')
            .map(tag => tag.trim().replace(/^["']|["']$/g, ''))
            .filter(tag => tag.length > 0)
            .slice(0, 3);

        res.json({
            success: true,
            taglines
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Generate mission and vision statements
 * POST /api/generate/mission-vision
 */
app.post('/api/generate/mission-vision', async (req, res) => {
    try {
        const { businessIdea, targetAudience, brandTone } = req.body;

        const prompt = `Create a mission statement and vision statement for this business:

Business: ${businessIdea}
Target Audience: ${targetAudience}
Brand Tone: ${brandTone}

Guidelines:
- Mission: What the company does and why it exists (2-3 sentences)
- Vision: What the company aspires to achieve long-term (1-2 sentences)
- Both should be inspiring and authentic
- Align with the brand tone

Format your response as:
MISSION: [mission statement]
VISION: [vision statement]`;

        const systemPrompt = "You are a strategic business consultant specializing in organizational purpose and brand strategy.";
        
        const response = await callGroqAPI(prompt, systemPrompt, 0.75);
        
        const missionMatch = response.match(/MISSION:\s*(.+?)(?=VISION:|$)/s);
        const visionMatch = response.match(/VISION:\s*(.+?)$/s);
        
        const mission = missionMatch ? missionMatch[1].trim() : '';
        const vision = visionMatch ? visionMatch[1].trim() : '';

        res.json({
            success: true,
            mission,
            vision
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Generate marketing copy
 * POST /api/generate/marketing-copy
 */
app.post('/api/generate/marketing-copy', async (req, res) => {
    try {
        const { businessIdea, brandName, tagline, brandTone, targetAudience } = req.body;

        const prompt = `Generate marketing copy for this brand across multiple channels:

Brand Name: ${brandName}
Tagline: ${tagline}
Business: ${businessIdea}
Target Audience: ${targetAudience}
Brand Tone: ${brandTone}

Create the following:
1. HERO: Website hero section text (one powerful sentence, max 15 words)
2. BIO: Social media bio (engaging, max 160 characters)
3. AD: Short ad copy for Facebook/Instagram (compelling, action-oriented, 2-3 sentences)
4. EMAIL: Email subject line (attention-grabbing, max 50 characters)
5. POST: Sample social media post (engaging, includes call-to-action, 2-3 sentences)

Format each on a new line starting with the label.`;

        const systemPrompt = "You are a performance marketing copywriter known for creating high-converting ad copy and engaging content.";
        
        const response = await callGroqAPI(prompt, systemPrompt, 0.8);
        
        const parseMarketing = (response) => {
            const lines = response.split('\n').filter(l => l.trim());
            return {
                hero: lines.find(l => l.includes('HERO:'))?.split('HERO:')[1]?.trim() || '',
                bio: lines.find(l => l.includes('BIO:'))?.split('BIO:')[1]?.trim() || '',
                ad: lines.find(l => l.includes('AD:'))?.split('AD:')[1]?.trim() || '',
                email: lines.find(l => l.includes('EMAIL:'))?.split('EMAIL:')[1]?.trim() || '',
                post: lines.find(l => l.includes('POST:'))?.split('POST:')[1]?.trim() || ''
            };
        };

        const marketingCopy = parseMarketing(response);

        res.json({
            success: true,
            marketingCopy
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Generate color palette
 * POST /api/generate/colors
 */
app.post('/api/generate/colors', async (req, res) => {
    try {
        const { businessIdea, brandTone, industry } = req.body;

        const prompt = `Generate a cohesive, professional color palette for this brand:

Business: ${businessIdea}
Industry: ${industry}
Brand Tone: ${brandTone}

Create a palette with 5 colors:
1. Primary (main brand color)
2. Secondary (complementary to primary)
3. Accent (for highlights and CTAs)
4. Neutral (backgrounds, text)
5. Background (light or dark base)

For each color, provide:
- Exact hex code
- Color name/purpose
- Usage guidelines

Format:
#HEXCODE - Color Name - Usage`;

        const systemPrompt = "You are a color theory expert and brand designer specializing in creating harmonious color systems.";
        
        const response = await callGroqAPI(prompt, systemPrompt, 0.7);
        
        const colorPalette = response.split('\n')
            .filter(line => line.includes('#'))
            .map(line => {
                const parts = line.split('-').map(p => p.trim());
                return {
                    hex: parts[0],
                    name: parts[1] || '',
                    usage: parts[2] || ''
                };
            })
            .slice(0, 5);

        res.json({
            success: true,
            colorPalette
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Generate typography recommendations
 * POST /api/generate/typography
 */
app.post('/api/generate/typography', async (req, res) => {
    try {
        const { brandTone, industry } = req.body;

        const prompt = `Recommend professional font pairings for this brand:

Brand Tone: ${brandTone}
Industry: ${industry}

Suggest:
1. Display/Heading Font (for titles and headlines)
2. Body/Text Font (for paragraphs and content)
3. Optional Accent Font (for special elements)

Choose from Google Fonts or widely available web fonts.
Explain why each font fits the brand personality.

Format:
HEADING: [Font Name] - [Reasoning]
BODY: [Font Name] - [Reasoning]
ACCENT: [Font Name] - [Reasoning]`;

        const systemPrompt = "You are a typography expert and brand designer with deep knowledge of font psychology and pairing.";
        
        const response = await callGroqAPI(prompt, systemPrompt, 0.7);
        
        const parseTypography = (response) => {
            const lines = response.split('\n');
            return {
                heading: {
                    font: lines.find(l => l.includes('HEADING:'))?.split('-')[0]?.split(':')[1]?.trim() || 'Playfair Display',
                    reasoning: lines.find(l => l.includes('HEADING:'))?.split('-')[1]?.trim() || ''
                },
                body: {
                    font: lines.find(l => l.includes('BODY:'))?.split('-')[0]?.split(':')[1]?.trim() || 'Inter',
                    reasoning: lines.find(l => l.includes('BODY:'))?.split('-')[1]?.trim() || ''
                },
                accent: {
                    font: lines.find(l => l.includes('ACCENT:'))?.split('-')[0]?.split(':')[1]?.trim() || '',
                    reasoning: lines.find(l => l.includes('ACCENT:'))?.split('-')[1]?.trim() || ''
                }
            };
        };

        const typography = parseTypography(response);

        res.json({
            success: true,
            typography
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Generate logo concept description
 * POST /api/generate/logo-concept
 */
app.post('/api/generate/logo-concept', async (req, res) => {
    try {
        const { brandName, businessIdea, brandTone, industry } = req.body;

        const prompt = `Create a detailed logo concept for this brand that can be used with image generation AI:

Brand Name: ${brandName}
Business: ${businessIdea}
Industry: ${industry}
Brand Tone: ${brandTone}

Provide a comprehensive visual description including:
- Overall style (minimalist, geometric, organic, abstract, etc.)
- Key visual elements or symbols
- Layout and composition
- Suggested colors from brand palette
- Typography style for the wordmark
- Mood and feeling the logo should convey

Write this as a detailed prompt for a logo designer or AI image generator.`;

        const systemPrompt = "You are a professional logo designer with expertise in visual identity systems and brand symbols.";
        
        const logoDescription = await callGroqAPI(prompt, systemPrompt, 0.75);

        res.json({
            success: true,
            logoDescription
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Complete brand generation (all-in-one)
 * POST /api/generate/complete-brand
 */
app.post('/api/generate/complete-brand', async (req, res) => {
    try {
        const { businessIdea, targetAudience, industry, brandTone } = req.body;

        // Validate inputs
        if (!businessIdea || !targetAudience || !industry || !brandTone) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields'
            });
        }

        // Generate all brand elements
        const brandData = {};

        // 1. Brand Names
        const namesPrompt = `Generate 5 creative brand names for: ${businessIdea}. Industry: ${industry}. Tone: ${brandTone}. One name per line.`;
        const namesResponse = await callGroqAPI(namesPrompt, "You are a brand naming expert.", 0.9);
        brandData.brandNames = namesResponse.trim().split('\n').map(n => n.trim()).filter(n => n).slice(0, 5);

        // Use first brand name for subsequent generation
        const primaryBrandName = brandData.brandNames[0];

        // 2. Taglines
        const taglinesPrompt = `Create 3 taglines for "${primaryBrandName}". Business: ${businessIdea}. Tone: ${brandTone}. One per line.`;
        const taglinesResponse = await callGroqAPI(taglinesPrompt, "You are a creative copywriter.", 0.85);
        brandData.taglines = taglinesResponse.trim().split('\n').map(t => t.trim()).filter(t => t).slice(0, 3);

        // 3. Mission & Vision
        const missionPrompt = `Create mission and vision for "${primaryBrandName}". Business: ${businessIdea}. Format: MISSION: [statement]\nVISION: [statement]`;
        const missionResponse = await callGroqAPI(missionPrompt, "You are a strategic consultant.", 0.75);
        const missionParts = missionResponse.split('VISION:');
        brandData.mission = missionParts[0].replace('MISSION:', '').trim();
        brandData.vision = missionParts[1] ? missionParts[1].trim() : '';

        // 4. Color Palette
        const colorPrompt = `Generate 5 hex colors for "${primaryBrandName}". Industry: ${industry}. Tone: ${brandTone}. Format: #HEXCODE - Name`;
        const colorResponse = await callGroqAPI(colorPrompt, "You are a color expert.", 0.7);
        brandData.colorPalette = colorResponse.split('\n')
            .filter(line => line.includes('#'))
            .map(line => {
                const [hex, name] = line.split('-').map(p => p.trim());
                return { hex, name };
            }).slice(0, 5);

        // 5. Typography
        const typoPrompt = `Recommend fonts for "${primaryBrandName}". Tone: ${brandTone}. Format: HEADING: [font]\nBODY: [font]`;
        const typoResponse = await callGroqAPI(typoPrompt, "You are a typography expert.", 0.7);
        brandData.typography = {
            heading: typoResponse.match(/HEADING:\s*(.+)/)?.[1]?.trim() || 'Playfair Display',
            body: typoResponse.match(/BODY:\s*(.+)/)?.[1]?.trim() || 'Inter'
        };

        // 6. Logo Concept
        const logoPrompt = `Describe a logo for "${primaryBrandName}". Business: ${businessIdea}. Tone: ${brandTone}. Detailed visual description.`;
        brandData.logoDescription = await callGroqAPI(logoPrompt, "You are a logo designer.", 0.75);

        // 7. Marketing Copy
        const marketingPrompt = `Create marketing copy for "${primaryBrandName}". Provide: HERO: [text]\nBIO: [text]\nAD: [text]`;
        const marketingResponse = await callGroqAPI(marketingPrompt, "You are a marketing copywriter.", 0.8);
        brandData.marketingCopy = {
            hero: marketingResponse.match(/HERO:\s*(.+)/)?.[1]?.trim() || '',
            bio: marketingResponse.match(/BIO:\s*(.+)/)?.[1]?.trim() || '',
            ad: marketingResponse.match(/AD:\s*(.+)/)?.[1]?.trim() || ''
        };

        res.json({
            success: true,
            brandData: {
                ...brandData,
                metadata: {
                    businessIdea,
                    targetAudience,
                    industry,
                    brandTone,
                    generatedAt: new Date().toISOString()
                }
            }
        });

    } catch (error) {
        console.error('Complete brand generation error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ==================== UTILITY ENDPOINTS ====================

/**
 * Health check
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        groqConfigured: !!process.env.GROQ_API_KEY
    });
});

/**
 * Brand personality analysis
 * POST /api/analyze/personality
 */
app.post('/api/analyze/personality', async (req, res) => {
    try {
        const { businessIdea, targetAudience } = req.body;

        const prompt = `Analyze the brand personality for this business:

Business: ${businessIdea}
Target Audience: ${targetAudience}

Identify:
1. Brand Archetype (e.g., Hero, Explorer, Sage, etc.)
2. Key Personality Traits (3-5 adjectives)
3. Brand Voice Characteristics
4. Emotional Appeal Strategy

Provide a concise analysis.`;

        const analysis = await callGroqAPI(prompt, "You are a brand psychologist and strategist.", 0.7);

        res.json({
            success: true,
            personality: analysis
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ==================== ERROR HANDLING ====================

app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: err.message
    });
});

// ==================== SERVER START ====================

app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║          🎨 BrandCraft API Server Running            ║
║                                                       ║
║          Port: ${PORT}                                   ║
║          Environment: ${process.env.NODE_ENV || 'development'}                   ║
║          Groq API: ${process.env.GROQ_API_KEY ? '✓ Configured' : '✗ Not configured'}            ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
    `);
});

module.exports = app;

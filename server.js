import express from 'express';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Secure HTTP Headers using Helmet
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                // Allow inline scripts/styles for React/Vite and external images
                // Some animation/libs can rely on eval/new Function in production.
                scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                imgSrc: ["'self'", "data:", "https://lawgsngqaeijgjlvetbc.supabase.co", "https://images.unsplash.com", "https://upload.wikimedia.org"],
                connectSrc: ["'self'", "https://lawgsngqaeijgjlvetbc.supabase.co", "wss://lawgsngqaeijgjlvetbc.supabase.co"],
                fontSrc: ["'self'", "data:"],
                objectSrc: ["'none'"],
                mediaSrc: ["'self'"],
                frameSrc: ["'self'", "https://lawgsngqaeijgjlvetbc.supabase.co"],
            },
        },
        crossOriginEmbedderPolicy: false,
    })
);

// Explicitly set X-Frame-Options to DENY to prevent Clickjacking
app.use((req, res, next) => {
    res.setHeader('X-Frame-Options', 'DENY');
    next();
});

// 2. Serve Vite Static Build
// The Vite build outputs to the 'dist' folder
const buildPath = path.join(__dirname, 'dist');
app.use(express.static(buildPath));

// 3. SPA Routing Catch-All
// Send all non-API requests back to index.html so React Router can handle them
app.use((req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Secure Nexu server running on http://localhost:${PORT}`);
    console.log('Helmet security headers are active.');
});

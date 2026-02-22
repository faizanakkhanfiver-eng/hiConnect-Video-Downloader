const express = require('express');
const cors = require('cors');
const youtubedl = require('youtube-dl-exec');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend')); // Frontend files ko serve karne ke liye

// API Route for downloading video info
app.post('/api/download', async (req, res) => {
    const { videoUrl } = req.body;

    if (!videoUrl) {
        return res.status(400).json({ error: 'Video URL dena zaroori hai!' });
    }

    try {
        console.log(`Processing URL: ${videoUrl}`);
        
        // Video ki details aur direct download link nikalna
        const output = await youtubedl(videoUrl, {
            dumpJson: true,
            noWarnings: true,
            noCallHome: true,
            noCheckCertificate: true,
        });

        // Agar successfully data mil jaye toh frontend par bhej dein
        res.json({
            success: true,
            title: output.title,
            thumbnail: output.thumbnail,
            downloadLink: output.url // Direct video stream link
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Video fetch karne mein masla aaya. Link check karein.' });
    }
});

// Direct MP4 file download karne ka route
app.get('/api/download-file', (req, res) => {
    const videoUrl = req.query.url;

    if (!videoUrl) {
        return res.status(400).send('Video URL is missing!');
    }

    try {
        console.log(`Downloading started for: ${videoUrl}`);

        // Browser ko batana ke yeh file play nahi karni, download karni hai
        res.header('Content-Disposition', 'attachment; filename="downloaded_video.mp4"');

        // Video ko direct user ke computer/mobile mein stream karna
        const subprocess = youtubedl.exec(videoUrl, {
            format: 'best',
            output: '-' // Yeh line sab se zaroori thi jo pehle miss ho gayi thi!
        }, { stdio: ['ignore', 'pipe', 'ignore'] });

        // Pipe ka matlab hai server se data direct user tak pohnchana
        subprocess.stdout.pipe(res);

        // Agar network slow ho ya video download hone mein masla aaye
        subprocess.on('error', (err) => {
            console.error("Stream Error:", err);
            if (!res.headersSent) {
                res.status(500).send("Video download process mein error aaya.");
            }
        });

    } catch (error) {
        console.error("Download Error:", error);
        res.status(500).send("Video download karne mein masla aaya.");
    }
});

// Server start karna
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
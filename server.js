const express = require('express');
const path = require('path');
const app = express();

// Serve static files from dist with extensions fallback
app.use(express.static(path.join(__dirname, 'dist'), {
  extensions: ['html', 'js', 'css', 'json'],
  setHeaders: (res, filePath) => {
    // Prevent caching of index.html to ensure fresh routing
    if (filePath.endsWith('index.html')) {
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

// Handle client routing - send index.html for all non-file requests
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

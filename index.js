const fs = require('fs');
const path = require('path');

// Read the file once when the function instance starts up (cold start).
// This is more efficient than reading from the filesystem on every request.
const htmlPath = path.join(__dirname, 'geogrid_visualizer.html');
let htmlContent;
try {
  htmlContent = fs.readFileSync(htmlPath, 'utf8');
} catch (err) {
  console.error('FATAL: Could not read HTML file on startup.', err);
  // If the file can't be read, the function is non-operational.
  // We'll still define the export so deployment doesn't fail,
  // but it will return an error on invocation.
}

/**
 * HTTP Cloud Function that serves a static HTML file.
 * This function serves a pre-loaded HTML file as the response.
 *
 * @param {object} req The Express.js request object.
 * @param {object} res The Express.js response object.
 */
exports.serveGeoGridVisualizer = async (req, res) => {
  // Set CORS headers to allow the browser to read the proxied response.
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, OPTIONS');

  // Handle preflight 'OPTIONS' requests sent by browsers for CORS.
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  // Simple router: if the path starts with /proxy/, handle it as a proxy request.
  if (req.path.startsWith('/proxy/')) {
    const parts = req.path.split('/'); // e.g., ['', 'proxy', 'board'|'rarity', '1']
    const apiType = parts[2];
    const gameId = parts[3];

    // Validate the input to ensure it's a valid type and a simple ID.
    const isValidGameId = gameId && /^[a-zA-Z0-9_-]+$/.test(gameId);

    if (!['board', 'rarity'].includes(apiType) || !isValidGameId) {
      res.status(400).send('Error: Invalid proxy request. Malformed API type or Game ID.');
      return;
    }

    // Determine the correct upstream API URL.
    const targetUrl = apiType === 'board'
      ? `https://cdn-assets.teuteuf.fr/data/geogrid/boards/${gameId}.json`
      : `https://api.geogridgame.com/api/game/rarity/${gameId}`;

    try {
      // Make the server-to-server request. Native fetch is available in Node.js 20.
      const apiResponse = await fetch(targetUrl);

      // Forward the content-type and status code from the target API.
      const contentType = apiResponse.headers.get('content-type');
      if (contentType) {
        res.set('Content-Type', contentType);
      }
      res.status(apiResponse.status).send(await apiResponse.text());
    } catch (error) {
      console.error(`Error proxying request to ${targetUrl}:`, error);
      res.status(502).send('Error: The proxy server could not fetch data from the upstream API.');
    }
  } else {
    // For any other path, serve the main HTML file.
    if (!htmlContent) {
      res.status(500).send('Error: The visualizer page could not be loaded due to a server configuration issue.');
      return;
    }
    res.set('Content-Type', 'text/html').status(200).send(htmlContent);
  }
};
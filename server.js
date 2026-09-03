const express = require('express');
const basicAuth = require('express-basic-auth');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

// Basic Authentication to keep it private
app.use(basicAuth({
    users: { 'mario': 'mario2026' },
    challenge: true,
    realm: 'PrivateSite',
}));

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// 1. CORS & JSON MUST come FIRST, before any routes
app.use(cors({ origin: '*' }));
app.use(express.json());

// 2. Routes come AFTER cors()
app.use('/api/auth', require('./routes/auth'));
app.use('/api/careers', require('./routes/careers'));
// Test Route
app.get('/', (req, res) => {
    res.json({ message: 'Smart Career Guidance API is running!' });
});

// Connect to MongoDB Atlas & Start Server
const PORT = process.env.PORT || 5000;

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB Atlas!');
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message);
    });
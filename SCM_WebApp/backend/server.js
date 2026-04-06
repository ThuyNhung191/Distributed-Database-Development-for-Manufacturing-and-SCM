require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const scmRoutes = require('./routes/scmRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Init Database
connectDB();

// Routes
app.use('/api', scmRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error('[System Error]:', err.stack);
    res.status(500).json({ success: false, message: 'Internal Server Error', detail: err.message });
});

// Bật Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`[Backend] Server đang chạy tại http://localhost:${PORT}`);
});

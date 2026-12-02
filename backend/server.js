require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const healthRoutes = require('./routes/healthRoutes');
const volunteerRoutes = require('./routes/volunteerRoutes');
const donationRoutes = require('./routes/donationRoutes');
const helpRequestRoutes = require('./routes/helpRequestRoutes');
const statsRoutes = require('./routes/statsRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// CORS must come first so preflight OPTIONS requests are handled
// before any body parsing or security middleware.
app.use(cors());
app.use(helmet());
app.use(express.json());
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Reject API requests with 503 while the DB connection is not ready,
// so no operation is ever buffered and left to time out.
const dbReady = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database is not connected yet. Please try again shortly.',
    });
  }
  next();
};

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/volunteer', dbReady, volunteerRoutes);
app.use('/api/donation', dbReady, donationRoutes);
app.use('/api/help-request', dbReady, helpRequestRoutes);
app.use('/api/dashboard-stats', dbReady, statsRoutes);
app.use('/api/admin', dbReady, adminRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  // Connect to the database FIRST. If this fails, the process exits
  // (see config/db.js) and the server never starts listening.
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();

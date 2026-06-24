import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

import { createPool } from './config/database.js';
import authRoutes from './routes/auth.js';
import { createUserTable } from './models/userModel.js';
import { createCampaignTable } from './models/campaignModel.js';
import { createMilestoneTable } from './models/milestoneModel.js';
import { createDonationTable } from './models/donationModel.js';
import donationRoutes from './routes/donation.js';
import campaignRoutes from './routes/campaign.js';
import milestoneRoutes from './routes/milestone.js';

import dashboardRoutes from './routes/dashboard.js';

import { errorResponse } from './utils/response.js';

import paymentRoutes from './routes/payment.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/payment', paymentRoutes);

// Test Routes
app.get('/', (req, res) => {
  res.json({
    message: "✅ Crowdfunding Backend - Pure MySQL is running!",
    version: "1.0.0"
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: "healthy", 
    database: "MySQL (mysql2)", 
    timestamp: new Date().toISOString() 
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  errorResponse(res, "Terjadi kesalahan internal server", 500, err);
});

// Start Server
const startServer = async () => {
  try {
    createPool();
    await createUserTable();
    await createCampaignTable();
    await createMilestoneTable();
    await createDonationTable();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Gagal memulai server:', error);
    process.exit(1);
  }
};

startServer();
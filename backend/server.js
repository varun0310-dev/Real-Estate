const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load .env
dotenv.config();

// Connect to MongoDB
// Initialize DB and then start the app
(async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Seed default roles and package settings after connection is ready
    const { seedDefaultRoles } = require('./controllers/roleController');
    const { seedPackageSettings } = require('./controllers/packageSettingsController');
    const { seedDefaultBlogs } = require('./controllers/blogController');
    await seedDefaultRoles();
    await seedPackageSettings();
    await seedDefaultBlogs();

    // Start subscription expiry cron
    const { startSubscriptionCron } = require('./cron/subscriptionCron');
    startSubscriptionCron();

    // Start the HTTP server
    const PORT = process.env.PORT || 3001;
    server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  } catch (err) {
    console.error('🚨 Server startup error:', err);
    process.exit(1);
  }
})();

// Create app and server
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
    cors: {
        origin: (origin, callback) => {
            // Allow requests with no origin (like mobile apps, curl, postman) or localhost/vite dev servers
            if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1') || origin === process.env.FRONTEND_URL) {
                callback(null, true);
            } else {
                callback(null, true);
            }
        },
        methods: ["GET", "POST", "PATCH", "DELETE"],
        credentials: true
    }
});

app.set('io', io);

const { setNotificationIo } = require('./utils/notificationService');
setNotificationIo(io);

const { initializeChatSocket } = require('./sockets/chat.socket');
initializeChatSocket(io);

// Middleware
app.use(cors());
app.use(express.json());

// Serve images from uploads folder
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api', require('./routes/contactRoutes'));
app.use('/api/properties', require('./routes/propertyRoutes'));
app.use('/api/locations', require('./routes/locationRoutes'));
app.use('/api/activity', require('./routes/activityRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/amenities', require('./routes/amenityRoutes'));
app.use('/api/settings', require('./routes/settingsRoutes'));
app.use('/api/roles', require('./routes/roleRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/subscriptions', require('./routes/subscriptionRoutes'));
app.use('/api/package-settings', require('./routes/packageSettingsRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));
app.use('/api/newsletter', require('./routes/newsletterRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
console.log('Notification routes registered');
console.log('Newsletter routes registered');
console.log('Blog routes registered');
console.log('Coupon & payment routes registered');
console.log('Amenity routes registered');
console.log('Category routes registered');
console.log('Settings routes registered');
console.log('Role & Admin routes registered');

// Global error handling middleware (handles Multer errors, file type/size validation, and JSON parsing/route errors)
const multer = require('multer');
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ 
                message: 'File size limit exceeded. Please upload files within the allowed size limit (up to 5MB for images, 50MB for videos).' 
            });
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({ 
                message: 'Too many files uploaded or unexpected file field. Please check your upload limits.' 
            });
        }
        return res.status(400).json({ 
            message: `Upload error: ${err.message}` 
        });
    }

    if (err && err.message) {
        // Validation / custom file filter errors
        if (err.message.includes('Invalid file type') || err.message.includes('Only image files') || err.message.includes('allowed') || err.message.includes('File size')) {
            return res.status(400).json({ message: err.message });
        }
        return res.status(err.status || 400).json({ message: err.message });
    }

    return res.status(500).json({ message: 'Internal server error' });
});

// Seed default roles
// Seeding moved to async init above

// Start subscription expiry cron
// Server startup handled in async IIFE above

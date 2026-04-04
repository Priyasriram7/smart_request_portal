const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors());

// Set security headers
app.use(helmet());

// Dev logging middleware
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Serve uploaded files statically (if any local uploads exist, but we use Cloudinary mostly)
// app.use('/uploads', express.static('uploads'));

// Routes
const authRoutes = require('./routes/auth');
const superadminRoutes = require('./routes/superadmin');
const staffRoutes = require('./routes/staff');
const studentRoutes = require('./routes/student');

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api', superadminRoutes); // teams, categories, users, analytics
app.use('/api/staff', staffRoutes);
app.use('/api/student', studentRoutes); // categories, requests
app.use('/api/notifications', studentRoutes); // we can mount notifications here too or separate it

// Basic route
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Error Middleware
const { errorHandler, notFound } = require('./middleware/error');
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

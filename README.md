# Smart Request Management Portal

A premium, modern MERN-stack application for managing requests between students, staff, and mentors. This portal features high-density analytics, glassmorphic UI, and complex role-based routing.

## 🚀 Features
- **Role-Based Access Control**: Separate dashboards for Students, Staff, and Superadmins.
- **Dynamic Request Tracking**: Real-time status updates and category-based filtering.
- **Advanced Analytics**: Visual data representations using Recharts.
- **Premium UI**: Modern dark/glassmorphic design using Tailwind CSS and Lucide icons.
- **Secure Authentication**: JWT-based authentication with protected routes.
- **Cloud Storage**: Integrated with Cloudinary for handling file uploads.

## 🛠️ Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Zustand (State Management), Lucide React, Recharts.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose).
- **Security**: JWT, Bcrypt, Helmet, CORS.

## 📦 Installation & Setup

### Prerequisites
- Node.js installed.
- MongoDB Atlas account.
- Cloudinary account.

### Backend Setup
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file and add:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_uri
   JWT_SECRET=your_jwt_secret
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## 🌐 Deployment
This project is optimized for deployment on **Render**.
- **Backend**: Deploy the `server` folder as a Node.js Web Service.
- **Frontend**: Deploy the `client` folder as a Static Site.
- **Redirects**: For React routing, add a rewrite rule `/* -> /index.html` on Render.

## 📄 License
This project is for educational purposes.

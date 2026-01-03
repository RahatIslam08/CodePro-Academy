const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");
const path = require("path");
require("dotenv").config();
const app = express();
const server = http.createServer(app);

// --------------------------------------
// IMPORT ROUTES
// --------------------------------------
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const courseRoutes = require("./routes/courses");
const lessonRoutes = require("./routes/lessons");
const quizRoutes = require("./routes/quizzes");
const commentRoutes = require("./routes/comments");
const codeRouter = require("./routes/code");
const chatRoutes = require("./routes/chatRoutes");
const teacherRoutes = require("./routes/teacher");
const paymentRoutes = require("./routes/payment");
const teacherDashboardRoutes = require("./routes/teacherDashboard");


// --------------------------------------
// MIDDLEWARE (in correct order)
// --------------------------------------

// 1. Security headers
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline scripts for React
  crossOriginEmbedderPolicy: false
}));

// 2. Logging
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// 3. CORS - Support multiple origins
const allowedOrigins = [
  process.env.CORS_ORIGIN || "http://localhost:3000",
  "http://localhost:3000",
  "http://localhost:3001",
  process.env.FRONTEND_URL
].filter(Boolean); // Remove undefined values

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === "development") {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
  })
);

// 4. Rate Limiting (only for API routes)
app.use(
  "/api/",
  rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: "Too many requests, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// 5. Body Parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// 6. Cookie Parser
app.use(cookieParser());

// --------------------------------------
// MONGODB CONNECTION
// --------------------------------------
mongoose
  .connect(process.env.MONGODB_URI, {
    // MongoDB connection options
    serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  })
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas successfully!");
    console.log("🌐 Database:", mongoose.connection.name);
  })
  .catch((error) => {
    console.error("❌ MongoDB connection error:", error);
    // Don't exit in production - allow graceful degradation
    if (process.env.NODE_ENV === "development") {
      console.warn("⚠️  Continuing without MongoDB connection in development...");
    } else {
      process.exit(1);
    }
  });

// --------------------------------------
// HEALTH CHECK (before API routes)
// --------------------------------------
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Codepro Academy API is running!",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
    mongodb: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

// --------------------------------------
// API ROUTES (must come before React routes)
// --------------------------------------
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/code", codeRouter);
app.use("/api/chat", chatRoutes);
app.use("/api/teacher", teacherRoutes);
app.use("/api/payment", paymentRoutes);

app.use("/api/teacher", teacherDashboardRoutes);

app.use("/uploads", express.static(path.join(__dirname, "uploads"), {
  setHeaders: function (res, path, stat) {
    // This header is crucial for playing videos across different ports
    res.set("Cross-Origin-Resource-Policy", "cross-origin");
    // Optional: Ensure other CORS headers are present for the file
    res.set("Access-Control-Allow-Origin", "*");
  }
}));

// --------------------------------------
// API 404 HANDLER (only for /api/* routes)
// --------------------------------------
app.use("/api/*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
    path: req.originalUrl,
    availableRoutes: [
      "/api/auth",
      "/api/users",
      "/api/courses",
      "/api/lessons",
      "/api/quizzes",
      "/api/comments",
      "/api/code",
      "/api/chat"
    ]
  });
});

// --------------------------------------
// SERVE REACT APP (Production only)
// --------------------------------------
if (process.env.NODE_ENV === "production") {
  // Serve static files from the React app build directory
  const buildPath = path.join(__dirname, "../frontend/build");
  
  app.use(express.static(buildPath));

  // Catch all handler: send back React's index.html file for any non-API routes
  app.get("*", (req, res) => {
    // Don't serve React app for API routes
    if (req.path.startsWith("/api")) {
      return res.status(404).json({
        success: false,
        message: "API route not found",
        path: req.originalUrl
      });
    }
    
    res.sendFile(path.join(buildPath, "index.html"));
  });
} else {
  // Development: Return helpful message for non-API routes
  app.get("*", (req, res) => {
    if (!req.path.startsWith("/api") && req.path !== "/health") {
      res.status(200).json({
        message: "Development mode: React app should be running on http://localhost:3000",
        note: "This is the backend server. Frontend runs separately in development.",
        requestedPath: req.path
      });
    }
  });
}

// --------------------------------------
// GLOBAL ERROR HANDLER
// --------------------------------------
app.use((error, req, res, next) => {
  console.error("🚨 ERROR:", error);

  // CORS error handling
  if (error.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "CORS: Origin not allowed",
      origin: req.headers.origin
    });
  }

  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
});

// --------------------------------------
// SOCKET.IO SETUP
// --------------------------------------
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ["websocket", "polling"]
});

// Initialize chat socket handler
const initializeChatSocket = require("./socket/chat");
initializeChatSocket(io);

// --------------------------------------
// START SERVER
// --------------------------------------
const PORT = process.env.PORT || 8080;

server.listen(PORT, () => {
  console.log("🚀 Codepro Academy Backend Server is running!");
  console.log(`📍 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 Health: http://localhost:${PORT}/health`);
  console.log(`📚 API Base: http://localhost:${PORT}/api`);
  console.log(`💬 Socket.IO: Enabled`);
  console.log(`🌐 CORS Origins: ${allowedOrigins.join(", ")}`);
  
  if (process.env.NODE_ENV === "production") {
    console.log(`📦 Serving React build from: ${path.join(__dirname, "../frontend/build")}`);
  } else {
    console.log(`💡 Development mode: Frontend should run on http://localhost:3000`);
  }
});

// --------------------------------------
// GRACEFUL SHUTDOWN
// --------------------------------------
process.on("SIGTERM", () => {
  console.log("🛑 SIGTERM received. Closing MongoDB...");
  mongoose.connection.close(() => {
    console.log("✅ MongoDB connection closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("🛑 SIGINT received. Closing MongoDB...");
  mongoose.connection.close(() => {
    console.log("✅ MongoDB connection closed");
    process.exit(0);
  });
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Promise Rejection:", err);
  // Don't exit in production, just log
  if (process.env.NODE_ENV === "development") {
    process.exit(1);
  }
});


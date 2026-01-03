# 🚀 Codepro Academy - Your Roadmap to Programming Growth

A comprehensive web-based learning platform for programming languages and software development.

## ✨ Features

- **Multi-Role Authentication**: Student, Teacher, and Admin roles
- **Course Management**: Comprehensive course system with lessons and quizzes
- **Interactive Learning**: Practice exercises and real-time feedback
- **AI-Powered Help**: Intelligent assistance for learners
- **Teacher Guidelines**: Expert guidance and mentorship
- **Comment System**: Interactive discussions for courses
- **Progress Tracking**: Monitor learning journey from basic to advanced

## 🛠️ Tech Stack

- **Frontend**: React.js + Tailwind CSS
- **Backend**: Express.js + Node.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT + bcrypt
- **State Management**: React Context API

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd codepro-academy
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   - Copy `.env.example` to `.env` in both `backend/` and `frontend/` directories
   - Update MongoDB connection string and other environment variables

4. **Run the application**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
codepro-academy/
├── frontend/          # React.js frontend application
├── backend/           # Express.js backend API
├── package.json       # Root package.json with scripts
└── README.md         # Project documentation
```

## 🔐 Environment Variables

### Backend (.env)
```
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Codepro Academy
```

## 🎯 Learning Paths

- **HTML & CSS**: Web fundamentals
- **JavaScript**: Dynamic web development
- **Python**: Data science and automation
- **Java**: Enterprise applications
- **Machine Learning**: AI and data analysis
- **Software Development**: Full-stack development

## 🤝 Contributing

This is a final year project. For contributions, please contact the project maintainer.

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ for the future of programming education**

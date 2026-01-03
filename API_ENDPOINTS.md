# API Endpoints Reference

## Base URL
- **Development**: `http://localhost:8080/api`
- **Production**: `https://yourdomain.com/api`

---

## 🔐 Authentication Routes (`/api/auth`)

### POST `/api/auth/register`
Register a new student
- **Body**: `{ name, email, password }`
- **Access**: Public
- **Response**: `{ success: true, token, user }`

### POST `/api/auth/login`
Login user (Student or Teacher)
- **Body**: `{ email, password }`
- **Access**: Public
- **Response**: `{ success: true, token, user }`

### GET `/api/auth/me`
Get current logged-in user
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Private
- **Response**: `{ success: true, user }`

### POST `/api/auth/create-teacher`
Create a new teacher (Admin only)
- **Body**: `{ name, email, password, department }`
- **Access**: Private (Admin)
- **Response**: `{ success: true, token, user }`

---

## 👤 User Routes (`/api/users`)

### GET `/api/users/profile`
Get user profile
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Private
- **Response**: `{ success: true, user }`

### PUT `/api/users/profile`
Update user profile
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ name, bio, skills, preferences }`
- **Access**: Private
- **Response**: `{ success: true, user }`

---

## 📚 Course Routes (`/api/courses`)

### GET `/api/courses`
Get all courses
- **Access**: Public/Private (depending on implementation)
- **Response**: `{ message: "Courses route - coming soon!" }`

### Additional course endpoints (to be implemented)

---

## 📖 Lesson Routes (`/api/lessons`)

### GET `/api/lessons`
Get all lessons
- **Access**: Public/Private (depending on implementation)

### Additional lesson endpoints (to be implemented)

---

## 📝 Quiz Routes (`/api/quizzes`)

### GET `/api/quizzes`
Get all quizzes
- **Access**: Public/Private (depending on implementation)

### Additional quiz endpoints (to be implemented)

---

## 💬 Comment Routes (`/api/comments`)

### GET `/api/comments`
Get all comments
- **Access**: Public/Private (depending on implementation)

### Additional comment endpoints (to be implemented)

---

## 💻 Code Routes (`/api/code`)

### POST `/api/code/analyze-code`
Analyze code
- **Body**: `{ code: "string" }`
- **Access**: Public/Private (depending on implementation)
- **Response**: Analysis response

---

## 💬 Chat Routes (`/api/chat`)

### POST `/api/chat/room`
Create or get a chat room between two users
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ otherUserId: "userId" }`
- **Access**: Private
- **Response**: `{ success: true, room, otherUser }`

### GET `/api/chat/rooms`
Get all chat rooms for current user
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Private
- **Response**: `{ success: true, rooms: [...] }`

### GET `/api/chat/messages/:roomId`
Get messages for a specific room
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Private
- **Response**: `{ success: true, messages: [...] }`

### POST `/api/chat/message`
Save a message to database
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ chatRoomId: "roomId", text: "message text" }`
- **Access**: Private
- **Response**: `{ success: true, message }`

### GET `/api/chat/users`
Get all users available for chat
- **Headers**: `Authorization: Bearer <token>`
- **Access**: Private
- **Response**: `{ success: true, users: [...] }`

---

## 🔌 Socket.IO Events

### Client → Server:
- `joinRoom` - Join a chat room
- `sendMessage` - Send a message
- `typing` - Typing indicator
- `leaveRoom` - Leave a chat room

### Server → Client:
- `newMessage` - New message received
- `typing` - User typing indicator
- `userJoined` - User joined room
- `error` - Error occurred

---

## 🏥 Health Check

### GET `/health`
Server health check
- **Access**: Public
- **Response**: `{ status: "OK", message, timestamp, environment, mongodb }`

---

## 📋 Response Format

### Success Response:
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response:
```json
{
  "success": false,
  "message": "Error message",
  "path": "/api/route" // (for 404 errors)
}
```

---

## 🔒 Authentication

Most routes require authentication via JWT token:

```
Authorization: Bearer <your-jwt-token>
```

Token can be obtained from:
- `/api/auth/login`
- `/api/auth/register`
- `/api/auth/create-teacher`

---

## ⚠️ Error Codes

- `200` - Success
- `400` - Bad Request
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (CORS or permission denied)
- `404` - Not Found
- `500` - Internal Server Error

---

## 🧪 Testing

### Using cURL:

```bash
# Health check
curl http://localhost:8080/health

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'

# Get current user (replace TOKEN)
curl http://localhost:8080/api/auth/me \
  -H "Authorization: Bearer TOKEN"
```

### Using Postman/Insomnia:

1. Set base URL: `http://localhost:8080`
2. For protected routes, add header:
   - Key: `Authorization`
   - Value: `Bearer <your-token>`

---

## 📝 Notes

- All timestamps are in ISO 8601 format
- File uploads are limited to 10MB
- Rate limiting: 100 requests per 15 minutes per IP
- CORS is enabled for configured origins
- Socket.IO requires authentication via token in connection auth


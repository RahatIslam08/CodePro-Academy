# Teacher-Student Community Chat System - Implementation Guide

## ✅ Implementation Complete

A complete real-time chat system has been added to your MERN project. The system allows teachers, students, and admins to communicate with each other in real-time.

---

## 📁 Files Created/Modified

### Backend Files Created:
1. **`backend/models/ChatRoom.js`** - Chat room model
2. **`backend/models/Message.js`** - Message model
3. **`backend/routes/chatRoutes.js`** - Chat REST API routes
4. **`backend/socket/chat.js`** - Socket.IO server for real-time messaging

### Backend Files Modified:
1. **`backend/server.js`** - Added Socket.IO integration and chat routes

### Frontend Files Created:
1. **`frontend/src/lib/socket.js`** - Shared socket connection utility
2. **`frontend/src/pages/community/ChatList.jsx`** - List of users and chat rooms
3. **`frontend/src/pages/community/ChatRoom.jsx`** - Chat interface component
4. **`frontend/src/pages/community/ChatBox.jsx`** - Message display component

### Frontend Files Modified:
1. **`frontend/src/App.js`** - Added community chat routes
2. **`frontend/src/contexts/AuthContext.js`** - Added socket initialization on login

---

## 🔧 Backend API Endpoints

All endpoints require JWT authentication via `Authorization: Bearer <token>` header.

### 1. Create or Get Chat Room
```
POST /api/chat/room
Body: { otherUserId: "userId" }
Response: { success: true, room: {...}, otherUser: {...} }
```

### 2. Get All Chat Rooms for Current User
```
GET /api/chat/rooms
Response: { success: true, rooms: [...] }
```

### 3. Get Messages for a Room
```
GET /api/chat/messages/:roomId
Response: { success: true, messages: [...] }
```

### 4. Save a Message
```
POST /api/chat/message
Body: { chatRoomId: "roomId", text: "message text" }
Response: { success: true, message: {...} }
```

### 5. Get All Users (for chat list)
```
GET /api/chat/users
Response: { success: true, users: [...] }
```

---

## 🔌 Socket.IO Events

### Client → Server Events:

1. **`joinRoom`** - Join a chat room
   ```javascript
   socket.emit('joinRoom', roomId);
   ```

2. **`sendMessage`** - Send a message
   ```javascript
   socket.emit('sendMessage', { roomId, text });
   ```

3. **`typing`** - Typing indicator
   ```javascript
   socket.emit('typing', { roomId, isTyping: true/false });
   ```

4. **`leaveRoom`** - Leave a chat room
   ```javascript
   socket.emit('leaveRoom', roomId);
   ```

### Server → Client Events:

1. **`newMessage`** - New message received
   ```javascript
   socket.on('newMessage', (data) => {
     // data.message contains the message object
   });
   ```

2. **`typing`** - User typing indicator
   ```javascript
   socket.on('typing', (data) => {
     // data.userId, data.userName, data.isTyping
   });
   ```

3. **`userJoined`** - User joined room
   ```javascript
   socket.on('userJoined', (data) => {
     // data.userId, data.userName
   });
   ```

4. **`error`** - Error occurred
   ```javascript
   socket.on('error', (error) => {
     // error.message
   });
   ```

---

## 🎨 Frontend Routes

### Community Chat Routes:

1. **`/community`** - Chat list page (shows all users and existing chats)
2. **`/community/chat/:userId`** - Individual chat room

### Example Usage in Your Components:

```jsx
import { Link } from 'react-router-dom';

// Link to start a chat with a user
<Link to={`/community/chat/${userId}`}>
  Chat with {userName}
</Link>

// Link to community chat list
<Link to="/community">Community Chat</Link>
```

---

## 🚀 How to Run & Test

### 1. Install Dependencies (Already Done)
```bash
# Backend
cd backend
npm install socket.io

# Frontend
cd frontend
npm install socket.io-client
```

### 2. Start Backend Server
```bash
cd backend
npm run dev
# or
npm start
```

The server should show:
```
✅ Connected to MongoDB Atlas successfully!
🚀 Codepro Academy Backend Server is running!
📍 Port: 8080
💬 Socket.IO: Enabled
```

### 3. Start Frontend
```bash
cd frontend
npm start
```

### 4. Test the Chat System

1. **Login** as a user (student, teacher, or admin)
2. **Navigate** to `/community` in your browser
3. **View** the list of all users you can chat with
4. **Click** on any user to start a chat
5. **Send messages** in real-time
6. **Test typing indicators** by typing in the message box
7. **Open** the same chat in another browser/incognito window with a different user to test real-time messaging

---

## 🔐 Authentication Integration

The chat system uses your existing JWT authentication:

- **No new login required** - Uses the same token from `localStorage.getItem('token')`
- **Socket authentication** - JWT token is sent in socket connection auth
- **REST API authentication** - Uses `Authorization: Bearer <token>` header
- **Auto-initialization** - Socket connects automatically when user logs in
- **Auto-disconnect** - Socket disconnects when user logs out

---

## 📊 Database Models

### ChatRoom Model:
- `members`: Array of user IDs (2 members per room)
- `lastMessage`: Reference to last message
- `lastMessageAt`: Timestamp of last message
- `timestamps`: createdAt, updatedAt

### Message Model:
- `chatRoomId`: Reference to chat room
- `sender`: Reference to sender (User or Teacher)
- `text`: Message content
- `readBy`: Array of users who read the message
- `isDeleted`: Soft delete flag
- `timestamps`: createdAt, updatedAt

---

## 🎯 Key Features

✅ **Real-time messaging** - Instant message delivery via Socket.IO  
✅ **Typing indicators** - See when someone is typing  
✅ **Message history** - All messages saved in MongoDB  
✅ **User list** - Browse all available users  
✅ **Chat rooms** - Automatic room creation between users  
✅ **Multi-role support** - Works with Students, Teachers, and Admins  
✅ **JWT authentication** - Secure socket and REST API  
✅ **Responsive UI** - TailwindCSS styling  
✅ **Auto-scroll** - Messages auto-scroll to bottom  
✅ **Error handling** - Comprehensive error handling  

---

## 🛠️ Customization

### Change Backend Port:
Update `backend/server.js`:
```javascript
const PORT = process.env.PORT || 8080; // Change default port
```

### Change Frontend Socket URL:
Update `frontend/src/lib/socket.js`:
```javascript
const backendPort = process.env.REACT_APP_BACKEND_PORT || '8080';
```

### Add Message Features:
- Edit `backend/models/Message.js` to add fields (e.g., `attachments`, `reactions`)
- Update `backend/socket/chat.js` to handle new message types
- Update `frontend/src/pages/community/ChatBox.jsx` to display new features

---

## ⚠️ Important Notes

1. **Socket.IO CORS**: Make sure your backend CORS settings allow your frontend origin
2. **JWT Secret**: Ensure `JWT_SECRET` is set in your backend `.env` file
3. **MongoDB Connection**: Chat models require MongoDB connection
4. **Token Storage**: Tokens are stored in `localStorage` - ensure this is acceptable for your security requirements
5. **Teacher Model**: The chat system works with both `User` and `Teacher` models

---

## 🐛 Troubleshooting

### Socket not connecting:
- Check browser console for errors
- Verify JWT token is in localStorage
- Check backend logs for authentication errors
- Ensure CORS is properly configured

### Messages not appearing:
- Check MongoDB connection
- Verify room membership
- Check browser console for errors
- Verify socket events are being emitted/received

### Authentication errors:
- Ensure token is valid and not expired
- Check that user exists in either User or Teacher model
- Verify JWT_SECRET matches between login and chat

---

## 📝 Example Usage in Your App

Add a "Chat" button to your navbar or user profile:

```jsx
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function Navbar() {
  const { isAuthenticated } = useAuth();
  
  return (
    <nav>
      {/* ... other nav items ... */}
      {isAuthenticated && (
        <Link to="/community" className="nav-link">
          💬 Community Chat
        </Link>
      )}
    </nav>
  );
}
```

Or add a chat button to user profiles:

```jsx
import { Link } from 'react-router-dom';

function UserProfile({ userId, userName }) {
  return (
    <div>
      <h2>{userName}</h2>
      <Link 
        to={`/community/chat/${userId}`}
        className="px-4 py-2 bg-blue-500 text-white rounded"
      >
        Start Chat
      </Link>
    </div>
  );
}
```

---

## ✅ Testing Checklist

- [ ] Login as a student
- [ ] Navigate to `/community`
- [ ] See list of all users
- [ ] Click on a teacher to start chat
- [ ] Send a message
- [ ] Open same chat in another browser as the teacher
- [ ] Verify real-time message delivery
- [ ] Test typing indicator
- [ ] Verify messages persist after page refresh
- [ ] Test with multiple users
- [ ] Verify socket disconnects on logout

---

## 🎉 You're All Set!

The chat system is fully integrated and ready to use. All users (students, teachers, admins) can now communicate with each other in real-time without any additional setup.

For questions or issues, check the console logs and ensure all dependencies are installed correctly.


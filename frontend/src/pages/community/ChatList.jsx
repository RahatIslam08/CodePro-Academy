import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../lib/api';
import { MessageCircle, Search, Loader2 } from 'lucide-react';

const ChatList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'rooms'

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersRes, roomsRes] = await Promise.all([
        api.get('/chat/users'),
        api.get('/chat/rooms')
      ]);

      if (usersRes.data.success) setUsers(usersRes.data.users || []);
      if (roomsRes.data.success) setRooms(roomsRes.data.rooms || []);
    } catch (error) {
      console.error('Error loading chat data:', error);
    } finally {
      setLoading(false);
    }
  };

  // create or get room with other user, then navigate to real room id
  const handleStartChat = async (otherUserId) => {
    try {
      const response = await api.post('/chat/room', { otherUserId });
      if (response.data.success && response.data.room) {
        const roomId = response.data.room._id;
        // Ensure rooms list contains the room (so "My Chats" updates)
        setRooms(prev => {
          if (prev.find(r => r._id === roomId)) return prev;
          return [response.data.room, ...prev];
        });
        navigate(`/community/chat/${roomId}`);
      }
    } catch (error) {
      console.error('Error starting chat:', error);
    }
  };

  // open existing room by roomId
  const handleOpenRoom = (roomId) => {
    navigate(`/community/chat/${roomId}`);
  };

  // Safe filtering for search
  const filteredUsers = users.filter(u =>
    (u?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
     u?.email?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredRooms = rooms.filter(room =>
    (room?.otherUser?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
     room?.otherUser?.email?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatLastMessage = (message) => {
    if (!message) return 'No messages yet';
    const text = message.text || '';
    return text.length > 50 ? text.substring(0, 50) + '...' : text;
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <MessageCircle className="w-6 h-6 text-blue-500" />
          Community Chat
        </h1>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'users'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Users
          </button>
          <button
            onClick={() => setActiveTab('rooms')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'rooms'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            My Chats ({rooms.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'users' ? (
          <div className="divide-y divide-gray-200">
            {filteredUsers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchQuery ? 'No users found' : 'No users available'}
              </div>
            ) : (
              filteredUsers.map((chatUser) => (
                <div
                  key={chatUser?._id}
                  onClick={() => handleStartChat(chatUser?._id)}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gray-400 flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                      {chatUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-800 truncate">
                          {chatUser?.name || 'Unnamed'}
                        </h3>
                        <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full capitalize">
                          {chatUser?.role || 'unknown'}
                        </span>
                        {chatUser?.type === 'Teacher' && chatUser?.department && (
                          <span className="text-xs text-gray-500">
                            • {chatUser.department}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 truncate">
                        {chatUser?.email || 'No email'}
                      </p>
                      {chatUser?.bio && (
                        <p className="text-xs text-gray-400 mt-1 truncate">
                          {chatUser.bio}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredRooms.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchQuery ? 'No chats found' : 'No chats yet. Start a conversation!'}
              </div>
            ) : (
              filteredRooms.map((room) => (
                <div
                  key={room?._id}
                  onClick={() => handleOpenRoom(room?._id)}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gray-400 flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
                      {room?.otherUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-gray-800 truncate">
                          {room?.otherUser?.name || 'Unnamed'}
                        </h3>
                        {room?.lastMessageAt && (
                          <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                            {formatTime(room.lastMessageAt)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 truncate">
                        {formatLastMessage(room?.lastMessage)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatList;

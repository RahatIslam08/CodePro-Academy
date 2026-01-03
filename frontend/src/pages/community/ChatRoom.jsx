import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSocket } from '../../lib/socket';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import ChatBox from './ChatBox';
import { ArrowLeft, Send, Loader2 } from 'lucide-react';

const ChatRoom = () => {
  const { userId:roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth(); // <--- SUSPECT #1: Does this reference change every render?
  
  // Stable ID for dependencies
  const userId = user?._id ? user._id.toString() : null;

  // --- DEBUG LOGS: COMPONENT RENDER ---
  console.log('------------------------------------------');
  console.log('🔄 [RENDER] ChatRoom Component Rendering');
  console.log('   - roomId:', roomId);
  console.log('   - userId:', userId);
  console.log('   - user Object Reference Changed?', useRef(user).current !== user); // Check if context is unstable
  
  // State
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [room, setRoom] = useState(null);
  const [otherUser, setOtherUser] = useState(null);
  const [sending, setSending] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);

  // Refs
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const socketRef = useRef(null);
  
  // Keep track of mount status
  const isMounted = useRef(false);

  // 1. HANDLERS
  const handleNewMessage = useCallback((data) => {
    console.log('📩 [SOCKET] New Message Received:', data);
    if (!data || !data.message) return;
    setMessages(prev => [...prev, data.message]);
  }, []);

  const handleTypingEvent = useCallback((data) => {
    // console.log('⌨️ [SOCKET] Typing Event:', data); // Uncomment if needed
    if (!data) return;
    if (data.userId && userId && data.userId !== userId) {
      setOtherUserTyping(Boolean(data.isTyping));
      if (data.isTyping) {
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setOtherUserTyping(false), 3000);
      }
    }
  }, [userId]);

  const handleSocketError = useCallback((err) => {
    console.error('❌ [SOCKET] Error:', err);
  }, []);

  // 2. EFFECT: MAIN DATA FETCH
  useEffect(() => {
    // LOG WHICH DEPENDENCY TRIGGERED THIS
    console.log('🚀 [EFFECT TRIGGERED] Main Data Fetch');
    console.log('   - Dependency State: roomId=', roomId, ', userId=', userId);

    if (!roomId || !userId) {
      console.log('   ABORT: Missing roomId or userId');
      return;
    }

    isMounted.current = true;
    
    const fetchRoomData = async () => {
      console.log('   ⏳ [API START] Fetching rooms...');
      try {
        setLoading(true);
        
        // A. Fetch Rooms
        const roomsRes = await api.get('/chat/rooms');
        console.log('   ✅ [API RES] Rooms fetched:', roomsRes.data);

        if (!roomsRes.data.success) throw new Error('Failed to load rooms');

        const foundRoom = roomsRes.data.rooms.find(r => r._id === roomId);
        
        if (!foundRoom) {
          console.warn('   ⚠️ [WARN] Room not found in list. Redirecting...');
          // navigate('/community'); // COMMENTED OUT FOR DEBUGGING prevents loop redirects
          setLoading(false); // Stop spinner so we can see the error
          return;
        }

        if (!isMounted.current) return;

        console.log('   🏠 [DATA] Room Found:', foundRoom.name);
        setRoom(foundRoom);
        setOtherUser(foundRoom.otherUser);

        // B. Fetch Messages
        console.log('   ⏳ [API START] Fetching messages...');
        const messagesResponse = await api.get(`/chat/messages/${roomId}`);
        console.log('   ✅ [API RES] Messages fetched count:', messagesResponse.data.messages?.length);
        
        if (messagesResponse.data.success) {
           setMessages(messagesResponse.data.messages || []);
        }

      } catch (error) {
        console.error('   ❌ [API ERROR] Error loading chat:', error);
      } finally {
        if (isMounted.current) {
            console.log('   🛑 [STATE] setLoading(false)');
            setLoading(false);
        }
      }
    };

    fetchRoomData();

    return () => { 
        console.log('🧹 [CLEANUP] Main Effect Cleanup');
        isMounted.current = false; 
    };

  // CHECK THIS ARRAY CAREFULLY
  }, [roomId, userId]); // We REMOVED 'navigate' to see if that was causing loops

  // 3. EFFECT: SOCKET
  useEffect(() => {
    if (!roomId || !userId) return;
    console.log('🔌 [EFFECT] Initializing Socket...');

    const socket = getSocket();
    if (!socket) {
        console.warn('   ⚠️ Socket is null!');
        return;
    }
    
    socketRef.current = socket;

    socket.on('newMessage', handleNewMessage);
    socket.on('typing', handleTypingEvent);
    socket.on('error', handleSocketError);

    if (socket.connected) {
      console.log('   ✅ Socket is connected. Emitting joinRoom:', roomId);
      socket.emit('joinRoom', roomId);
    } else {
      console.log('   ⏳ Socket connecting... waiting for connect event');
      socket.once('connect', () => {
        console.log('   ✅ Connected! Joining room:', roomId);
        socket.emit('joinRoom', roomId);
      });
    }

    return () => {
      console.log('🔌 [CLEANUP] Socket Disconnect/Leave');
      socket.emit('leaveRoom', roomId);
      socket.off('newMessage', handleNewMessage);
      socket.off('typing', handleTypingEvent);
      socket.off('error', handleSocketError);
    };
  }, [roomId, userId, handleNewMessage, handleTypingEvent, handleSocketError]);


  // 4. SCROLL EFFECT
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, otherUserTyping]);


  // --- RENDER HELPERS ---
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !room || sending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      const socket = socketRef.current;
      if (socket && room) {
        console.log('📤 [SEND] Emitting message:', messageText);
        socket.emit('sendMessage', {
          roomId: room._id,
          text: messageText
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    const socket = socketRef.current;
    if (!socket || !room) return;
    
    // Only emit typing if not already emitting recently (simple throttle)
    // socket.emit('typing', { roomId: room._id, isTyping: true });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      if (socket && room) {
        socket.emit('typing', { roomId: room._id, isTyping: false });
      }
    }, 1000);
  };

  // --- UI ---
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen flex-col gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <p className="text-gray-500 font-mono text-sm">Loading Chat... Check Console if stuck.</p>
        <div className="text-xs text-gray-400">
            Room: {roomId || 'None'} <br/>
            User: {userId || 'None'}
        </div>
      </div>
    );
  }

  if (!room || !otherUser) {
    return (
      <div className="flex items-center justify-center h-screen flex-col">
        <p className="text-red-500 mb-4 font-bold">Error: Room Data Missing</p>
        <p className="text-sm text-gray-600">Check the console logs for "[API ERROR]" or "Room not found"</p>
        <button onClick={() => navigate('/community')} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded">
            Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate('/community')} className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center text-white font-semibold">
          {otherUser.name?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="flex-1">
          <h2 className="font-semibold text-gray-800">{otherUser.name}</h2>
          <p className="text-sm text-gray-500 capitalize">{otherUser.role}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.map((message, i) => (
            <ChatBox
            key={message._id || i}
            message={message}
            isOwnMessage={message.sender?._id?.toString() === userId || message.sender === userId}
            />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={handleTyping}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
            placeholder="Type a message..."
          />
          <button type="submit" disabled={sending} className="px-4 py-2 bg-blue-500 text-white rounded-lg">
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatRoom;
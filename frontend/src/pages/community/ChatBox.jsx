import React from 'react';

const ChatBox = ({ message, isOwnMessage }) => {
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

  const senderName = message?.sender?.name || 'Unknown';

  return (
    <div
      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className={`flex items-start gap-2 max-w-[70%] ${
          isOwnMessage ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        {/* Avatar */}
        <div
          className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white text-sm font-semibold ${
            isOwnMessage ? 'bg-blue-500' : 'bg-gray-500'
          }`}
        >
          {senderName.charAt(0).toUpperCase() || 'U'}
        </div>

        {/* Message Content */}
        <div
          className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}
        >
          {!isOwnMessage && (
            <span className="text-xs text-gray-600 mb-1 px-2">
              {senderName}
            </span>
          )}

          <div
            className={`rounded-lg px-4 py-2 ${
              isOwnMessage ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'
            }`}
          >
            <p className="text-sm whitespace-pre-wrap break-words">
              {message?.text}
            </p>
          </div>

          <span
            className={`text-xs text-gray-500 mt-1 px-2 ${isOwnMessage ? 'text-right' : 'text-left'}`}
          >
            {formatTime(message?.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;

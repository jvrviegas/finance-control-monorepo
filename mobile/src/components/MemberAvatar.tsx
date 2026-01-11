import React from 'react';
import { View, Text, Image } from 'react-native';
import { useWebSocket } from '../contexts/WebSocketContext';

interface MemberAvatarProps {
  userId: string;
  name: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  showStatus?: boolean;
}

export const MemberAvatar: React.FC<MemberAvatarProps> = ({ 
  userId, 
  name, 
  avatarUrl, 
  size = 'md',
  showStatus = true 
}) => {
  const { onlineUsers } = useWebSocket();
  const isOnline = onlineUsers.has(userId);

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  const statusSizeClasses = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
  };

  const getInitials = (name: string) => {
    return (name || 'User')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <View className="relative">
      <View
        className={`${sizeClasses[size]} rounded-full bg-systemGray5 items-center justify-center overflow-hidden border border-systemGray4`}
      >
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <Text className="font-semibold text-label">{getInitials(name)}</Text>
        )}
      </View>
      
      {showStatus && isOnline && (
        <View
          className={`absolute bottom-0 right-0 ${statusSizeClasses[size]} rounded-full bg-systemGreen border-2 border-systemBackground`}
        />
      )}
    </View>
  );
};

import { RootState } from "@/store/store";
import { Tabs } from "expo-router";
import {
  Home,
  Search,
  Settings
} from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';
import { useSelector } from 'react-redux';

// Custom tab bar icon component with badge support
const TabBarIcon = ({ 
  IconComponent, 
  color, 
  size = 24, 
  focused = false,
  showBadge = false,
  badgeCount = 0 
}: {
  IconComponent: any;
  color: string;
  size?: number;
  focused?: boolean;
  showBadge?: boolean;
  badgeCount?: number;
}) => {
  return (
    <View className="relative items-center justify-center">
      <View className={`p-1 rounded-lg ${focused ? 'bg-blue-100 dark:bg-blue-900/30' : ''}`}>
        <IconComponent 
          size={size} 
          color={color} 
          strokeWidth={focused ? 2.5 : 2}
        />
      </View>
      {showBadge && badgeCount > 0 && (
        <View className="absolute -top-1 -right-1 bg-red-500 rounded-full min-w-[16px] h-4 items-center justify-center px-1">
          <Text className="text-white text-xs font-bold">
            {badgeCount > 99 ? '99+' : badgeCount}
          </Text>
        </View>
      )}
    </View>
  );
};

// Custom tab bar label component
const TabBarLabel = ({ 
  label, 
  focused, 
  color 
}: { 
  label: string; 
  focused: boolean; 
  color: string; 
}) => {
  return (
    <Text 
      className={`text-xs mt-1 ${focused ? 'font-semibold' : 'font-normal'}`}
      style={{ color }}
    >
      {label}
    </Text>
  );
};

export default function TabLayout() {
    //@ts-ignore
  const theme = useSelector((state: RootState) => state.user?.preferences?.theme || 'light');
  const { user } = useSelector((state: RootState) => state.auth);
  
  const isDark = theme === 'dark';

  // Tab bar styling
  const tabBarStyle = {
    backgroundColor: isDark ? '#111827' : '#FFFFFF',
    borderTopColor: isDark ? '#374151' : '#E5E7EB',
    borderTopWidth: 1,
    paddingBottom: 8,
    paddingTop: 8,
    height: 80,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 8,
  };

  // Colors for different states
  const activeColor = isDark ? '#60A5FA' : '#3B82F6'; // blue-400 / blue-500
  const inactiveColor = isDark ? '#9CA3AF' : '#6B7280'; // gray-400 / gray-500
  const backgroundColor = isDark ? '#111827' : '#FFFFFF'; // gray-900 / white

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarStyle,
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: 4,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
        tabBarBackground: () => (
          <View 
            className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-white'}`}
            style={{ backgroundColor }}
          />
        ),
      }}
    >
      {/* Home/Gallery Tab */}
      <Tabs.Screen 
        name="gallery" 
        options={{
          title: 'Gallery',
          headerShown: false, // Explicitly hide header for this screen
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon 
              IconComponent={Home}
              color={color}
              focused={focused}
              size={24}
            />
          ),
          tabBarLabel: ({ color, focused }) => (
            <TabBarLabel 
              label="Gallery" 
              focused={focused} 
              color={color} 
            />
          ),
        }} 
      />

      {/* Search Tab */}
      <Tabs.Screen 
        name="search" 
        options={{
          title: 'Search',
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon 
              IconComponent={Search}
              color={color}
              focused={focused}
              size={24}
            />
          ),
          tabBarLabel: ({ color, focused }) => (
            <TabBarLabel 
              label="Search" 
              focused={focused} 
              color={color} 
            />
          ),
        }} 
      />


     

      {/* Settings/Profile Tab */}
      <Tabs.Screen 
        name="settings" 
        options={{
          title: 'Settings',
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon 
              IconComponent={Settings}
              color={color}
              focused={focused}
              size={24}
            />
          ),
          tabBarLabel: ({ color, focused }) => (
            <TabBarLabel 
              label="Settings" 
              focused={focused} 
              color={color} 
            />
          ),
        }} 
      />
    </Tabs>
  );
}
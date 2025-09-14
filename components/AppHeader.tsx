import {
    Bell,
    Filter,
    Grid3X3,
    List,
    Menu,
    Search,
    User
} from 'lucide-react-native';
import React from 'react';
import { SafeAreaView, StatusBar, Text, TouchableOpacity, View } from "react-native";
import { useDispatch, useSelector } from 'react-redux';
import { setPreferences } from '../store/slices/authSlice';
import { RootState } from '../store/store';

interface AppHeaderProps {
  title?: string;
  showBackButton?: boolean;
  showSearch?: boolean;
  showNotifications?: boolean;
  showMenu?: boolean;
  showViewToggle?: boolean;
  showFilter?: boolean;
  currentView?: 'grid' | 'list';
  onBackPress?: () => void;
  onSearchPress?: () => void;
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onFilterPress?: () => void;
  onViewToggle?: (view: 'grid' | 'list') => void;
  onProfilePress?: () => void;
}

const AppHeader = ({
  title = "FotoOwl Gallery",
  showBackButton = false,
  showSearch = false,
  showNotifications = false,
  showMenu = false,
  showViewToggle = false,
  showFilter = false,
  currentView = 'grid',
  onBackPress,
  onSearchPress,
  onMenuPress,
  onNotificationPress,
  onFilterPress,
  onViewToggle,
  onProfilePress,
}: AppHeaderProps) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  //@ts-ignore
  const theme = useSelector((state: RootState) => state.user?.preferences?.theme || 'light');
  
  const isDark = theme === 'dark';

  const handleViewToggle = () => {
    const newView = currentView === 'grid' ? 'list' : 'grid';
    onViewToggle?.(newView);
    // @ts-ignore
    dispatch(setPreferences({ preferredView: newView }));
  };

  const iconColor = isDark ? '#E5E7EB' : '#374151';
  const iconSize = 24;

  return (
    <>
      <StatusBar 
        backgroundColor={isDark ? '#111827' : '#FFFFFF'} 
        barStyle={isDark ? 'light-content' : 'dark-content'} 
      />
      <SafeAreaView className={`${isDark ? 'bg-gray-900' : 'bg-white'}`}>
        <View className={`px-4 py-3 border-b ${
          isDark ? 'border-gray-800 bg-gray-900' : 'border-gray-200 bg-white'
        }`}>
          <View className="flex-row items-center justify-between">
            {/* Left Section */}
            <View  className="flex-row items-center flex-1">
              {showBackButton ? (
                <TouchableOpacity
                  onPress={onBackPress}
                  className="mr-3 p-1"
                  accessibilityLabel="Go back"
                  accessibilityRole="button"
                  
                >
                  <Menu size={iconSize} />
                </TouchableOpacity>
              ) : showMenu ? (
                <TouchableOpacity
                  onPress={onMenuPress}
                  className="mr-3 p-1"
                  accessibilityLabel="Open menu"
                  accessibilityRole="button"
                  style={{borderWidth : 1}}
                >
                  <Menu size={iconSize} />
                </TouchableOpacity>
              ) : null}

              {/* App Logo & Title */}
              <View className="flex-row items-center flex-1">
                {/* <View className={`w-8 h-8 rounded-lg mr-3 items-center justify-center ${
                  isDark ? 'bg-blue-600' : 'bg-blue-500'
                }`}>
                  <Camera size={18} />
                </View> */}
                <Text className={`text-lg font-bold ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`} numberOfLines={1}>
                  {title}
                </Text>
              </View>
            </View>

            {/* Right Section */}
            <View className="flex-row items-center space-x-2">
              {/* Filter Button */}
              {showFilter && (
                <TouchableOpacity
                  onPress={onFilterPress}
                  className="p-2"
                  accessibilityLabel="Filter images"
                  accessibilityRole="button"
                >
                  <Filter size={iconSize}  />
                </TouchableOpacity>
              )}

              {/* View Toggle */}
              {showViewToggle && (
                <TouchableOpacity
                  onPress={handleViewToggle}
                  className="p-2"
                  accessibilityLabel={`Switch to ${currentView === 'grid' ? 'list' : 'grid'} view`}
                  accessibilityRole="button"
                >
                  {currentView === 'grid' ? (
                    <List size={iconSize}  />
                  ) : (
                    <Grid3X3 size={iconSize}  />
                  )}
                </TouchableOpacity>
              )}

              {/* Search Button */}
              {showSearch && (
                <TouchableOpacity
                  onPress={onSearchPress}
                  className="p-2"
                  accessibilityLabel="Search images"
                  accessibilityRole="button"
                >
                  <Search size={iconSize}  />
                </TouchableOpacity>
              )}

              {/* Notifications */}
              {showNotifications && (
                <TouchableOpacity
                  onPress={onNotificationPress}
                  className="p-2 relative"
                  accessibilityLabel="View notifications"
                  accessibilityRole="button"
                >
                  <Bell size={iconSize}  />
                  {/* Notification Badge */}
                  <View className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
                </TouchableOpacity>
              )}

              {/* User Profile */}
              <TouchableOpacity
                onPress={onProfilePress}
                className="p-1"
                accessibilityLabel="Open profile"
                accessibilityRole="button"
              >
                {user?.avatar ? (
                  <View className="w-8 h-8 rounded-full bg-gray-300 items-center justify-center overflow-hidden">
                    <Text className="text-xs">👤</Text>
                  </View>
                ) : (
                  <View className={`w-8 h-8 rounded-full items-center justify-center ${
                    isDark ? 'bg-gray-700' : 'bg-gray-200'
                  }`}>
                    <User size={16}  />
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Secondary Row (Optional - for breadcrumbs, tabs, etc.) */}
          {/* You can uncomment and customize this section as needed */}
          {/*
          <View className="flex-row items-center mt-3 pt-3 border-t border-gray-200">
            <TouchableOpacity className="mr-4">
              <Text className="text-blue-500 text-sm font-medium">All Photos</Text>
            </TouchableOpacity>
            <TouchableOpacity className="mr-4">
              <Text className="text-gray-500 text-sm">Favorites</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text className="text-gray-500 text-sm">Recent</Text>
            </TouchableOpacity>
          </View>
          */}
        </View>
      </SafeAreaView>
    </>
  );
};

export default AppHeader;
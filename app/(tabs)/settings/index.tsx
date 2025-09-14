import AppHeader from '@/components/AppHeader';
import EditTheme from '@/components/EditTheme';
import ProfileEditing from '@/components/ProfileEditing';
import { logout, setPreferences } from '@/store/slices/authSlice';
import { RootState } from '@/store/store';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import {
  Bell, Camera, ChevronRight, Download, HelpCircle, Info, LogOut, Moon, Shield, Smartphone, Star, Sun, Trash2, User,
  X
} from 'lucide-react-native';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

interface SettingsItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showChevron?: boolean;
  rightComponent?: React.ReactNode;
  danger?: boolean;
}

const SettingsItem = ({
  icon,
  title,
  subtitle,
  onPress,
  showChevron = true,
  rightComponent,
  danger = false,
}: SettingsItemProps) => {
  //@ts-ignore
  const theme = useSelector((state: RootState) => state.user?.preferences?.theme || 'light');
  const isDark = theme === 'dark';

  const [scaleValue] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.timing(scaleValue, {
      toValue: 0.98,
      duration: 100,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleValue, {
      toValue: 1,
      duration: 100,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className={`flex-row items-center px-4 py-4 mx-4 mb-2 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-white'
          }`}
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 3,
          elevation: 2,
        }}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        {/* Icon */}
        <View className={`w-10 h-10 rounded-full items-center justify-center mr-4 ${danger
          ? 'bg-red-100 dark:bg-red-900/30'
          : 'bg-blue-100 dark:bg-blue-900/30'
          }`}>
          {icon}
        </View>

        {/* Content */}
        <View className="flex-1">
          <Text className={`text-base font-medium ${danger
            ? 'text-red-600 dark:text-red-400'
            : isDark ? 'text-white' : 'text-gray-900'
            }`}>
            {title}
          </Text>
          {subtitle && (
            <Text className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
              {subtitle}
            </Text>
          )}
        </View>

        {/* Right Component */}
        {rightComponent || (showChevron && (
          <ChevronRight
            size={20}
            color={isDark ? '#9CA3AF' : '#6B7280'}
          />
        ))}
      </TouchableOpacity>
    </Animated.View>
  );
};

const SectionHeader = ({ title }: { title: string }) => {
  //@ts-ignore
  const theme = useSelector((state: RootState) => state.user?.preferences?.theme || 'light');
  const isDark = theme === 'dark';

  return (
    <Text className={`text-sm font-semibold uppercase tracking-wide px-4 py-3 ${isDark ? 'text-gray-400' : 'text-gray-500'
      }`}>
      {title}
    </Text>
  );
};

const Settings = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  //@ts-ignore
  const { preferences } = useSelector((state: RootState) => state.auth);
  console.log(preferences, "line 138");
  const theme = preferences?.theme || 'light';
  const isDark = theme === 'dark';
//@ts-ignore
  const [notifications, setNotifications] = useState(preferences?.notifications ?? true);
  //@ts-ignore
  const [autoDownload, setAutoDownload] = useState(preferences?.autoDownload ?? false);
  //@ts-ignore
  const [showOriginalQuality, setShowOriginalQuality] = useState(preferences?.showOriginalQuality ?? true);
  
  // Bottom sheet refs
  const profileBottomSheetRef = useRef<BottomSheet>(null);
  const themeBottomSheetRef = useRef<BottomSheet>(null);
  
  // Bottom sheet snap points
  const snapPoints = useMemo(() => ['10%'], []);
  
  console.log(JSON.stringify(preferences), "line 138");
  
  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    //@ts-ignore
    dispatch(setPreferences({ theme: newTheme }));
  };

  const handleNotificationToggle = (value: boolean) => {
    setNotifications(value);
    //@ts-ignore
    dispatch(setPreferences({ notifications: value }));
  };

  const handleAutoDownloadToggle = (value: boolean) => {
    setAutoDownload(value);
    //@ts-ignore
    dispatch(setPreferences({ autoDownload: value }));
  };

  const handleQualityToggle = (value: boolean) => {
    setShowOriginalQuality(value);
    //@ts-ignore
    dispatch(setPreferences({ showOriginalQuality: value }));
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => dispatch(logout())
        },
      ]
    );
  };

  const showThemeSelector = () => {
    Alert.alert(
      'Choose Theme',
      'Select your preferred theme',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Light',
          onPress: () => handleThemeChange('light'),
          style: theme === 'light' ? 'default' : 'default'
        },
        {
          text: 'Dark',
          onPress: () => handleThemeChange('dark'),
          style: theme === 'dark' ? 'default' : 'default'
        },
        {
          text: 'System',
          onPress: () => handleThemeChange('system'),
          // @ts-ignore
          style: theme === 'system' ? 'default' : 'default'
        },
      ]
    );
  };

  const getThemeIcon = () => {
    switch (theme) {
      case 'dark':
        return <Moon size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />;
      case 'light':
        return <Sun size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />;
      default:
        return <Smartphone size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />;
    }
  };

  const getThemeText = () => {
    switch (theme) {
      case 'dark':
        return 'Dark';
      case 'light':
        return 'Light';
      default:
        return 'System';
    }
  };

  // Bottom sheet callbacks
  const handleProfileBottomSheetChanges = useCallback((index: number) => {
    console.log('Profile bottom sheet changed to index:', index);
  }, []);

  const handleThemeBottomSheetChanges = useCallback((index: number) => {
    console.log('Theme bottom sheet changed to index:', index);
  }, []);

  return (
    <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <AppHeader
        title="Settings"
        showSearch={false}
        showNotifications={false}
        showViewToggle={false}
        showBackButton={false}
        showMenu={false}
      />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Profile Section */}
        <View className="pt-4">
          <SettingsItem
            icon={<User size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />}
            title={user?.name || 'Your Profile'}
            subtitle={user?.email || 'Edit your profile information'}
            onPress={() => profileBottomSheetRef.current?.expand()}
          />
        </View>

        {/* Appearance */}
        <SectionHeader title="Appearance" />
        <SettingsItem
          icon={getThemeIcon()} 
          title="Theme"
          subtitle={`Current: ${getThemeText()}`}
          onPress={() => themeBottomSheetRef.current?.expand()}
        />

        {/* App Settings */}
        <SectionHeader title="App Settings" />
        <SettingsItem
          icon={<Bell size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />}
          title="Push Notifications"
          subtitle="Get notified about new photos and updates"
          showChevron={false}
          rightComponent={
            <Switch
              value={notifications}
              onValueChange={handleNotificationToggle}
              trackColor={{ false: isDark ? '#374151' : '#E5E7EB', true: '#60A5FA' }}
              thumbColor={notifications ? '#FFFFFF' : '#9CA3AF'}
            />
          }
        />

        <SettingsItem
          icon={<Download size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />}
          title="Auto Download"
          subtitle="Automatically download photos for offline viewing"
          showChevron={false}
          rightComponent={
            <Switch
              value={autoDownload}
              onValueChange={handleAutoDownloadToggle}
              trackColor={{ false: isDark ? '#374151' : '#E5E7EB', true: '#60A5FA' }}
              thumbColor={autoDownload ? '#FFFFFF' : '#9CA3AF'}
            />
          }
        />

        <SettingsItem
          icon={<Camera size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />}
          title="High Quality Images"
          subtitle="Show images in original quality"
          showChevron={false}
          rightComponent={
            <Switch
              value={showOriginalQuality}
              onValueChange={handleQualityToggle}
              trackColor={{ false: isDark ? '#374151' : '#E5E7EB', true: '#60A5FA' }}
              thumbColor={showOriginalQuality ? '#FFFFFF' : '#9CA3AF'}
            />
          }
        />

        {/* Storage & Privacy */}
        <SectionHeader title="Storage & Privacy" />
        <SettingsItem
          icon={<Shield size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />}
          title="Privacy Settings"
          subtitle="Manage your privacy and data preferences"
          onPress={() => Alert.alert('Privacy', 'Privacy settings coming soon!')}
        />

        <SettingsItem
          icon={<Trash2 size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />}
          title="Clear Cache"
          subtitle="Free up storage space"
          onPress={() => Alert.alert('Clear Cache', 'Cache cleared successfully!')}
        />

        {/* Support */}
        <SectionHeader title="Support" />
        <SettingsItem
          icon={<HelpCircle size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />}
          title="Help & Support"
          subtitle="Get help and contact support"
          onPress={() => Alert.alert('Help', 'Help center coming soon!')}
        />

        <SettingsItem
          icon={<Star size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />}
          title="Rate App"
          subtitle="Share your feedback with us"
          onPress={() => Alert.alert('Rate App', 'Thank you for your feedback!')}
        />

        <SettingsItem
          icon={<Info size={22} color={isDark ? '#60A5FA' : '#3B82F6'} />}
          title="About"
          subtitle="Version 1.0.0"
          onPress={() => Alert.alert('About', 'FotoOwl Gallery App v1.0.0\nBuilt with React Native & Expo')}
        />

        {/* Account */}
        <SectionHeader title="Account" />
        <SettingsItem
          icon={<LogOut size={22} color="#EF4444" />}
          title="Sign Out"
          subtitle="Sign out of your account"
          onPress={handleLogout}
          showChevron={false}
          danger={true}
        />

        {/* Bottom Spacing */}
        <View className="h-8" />
      </ScrollView>

      {/* Profile Bottom Sheet */}
      <BottomSheet
        ref={profileBottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        onChange={handleProfileBottomSheetChanges}
        enablePanDownToClose
        backgroundStyle={{
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
        }}
        
      >
        <BottomSheetView style={{ flex: 1}}>
          <View className="flex-row justify-end items-end p-4">
            <X onPress={() => profileBottomSheetRef.current?.close()} size={24} color="black" />
          </View>
          <ProfileEditing />
        </BottomSheetView>
      </BottomSheet>

      {/* Theme Bottom Sheet */}
      <BottomSheet
        ref={themeBottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        onChange={handleThemeBottomSheetChanges}
        enablePanDownToClose
        backgroundStyle={{
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
        }}
      >
        <BottomSheetView style={{ flex: 1 }}>
          <EditTheme />
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
};

export default Settings;
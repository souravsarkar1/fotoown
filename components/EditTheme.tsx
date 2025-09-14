import { Ionicons } from '@expo/vector-icons'; // If using Expo
import React, { useState } from 'react';
import {
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { setPreferences } from '../store/slices/authSlice'; // Import your setPreferences action

interface RootState {
  auth: {
    preferences: {
      theme: 'light' | 'dark';
      preferredView?: 'grid' | 'list';
    };
  };
}

const EditTheme = () => {
  const dispatch = useDispatch();
  const { preferences } = useSelector((state: RootState) => state.auth);
  console.log(preferences);
  const [selectedTheme, setSelectedTheme] = useState<'light' | 'dark'>(preferences.theme);
  const [isLoading, setIsLoading] = useState(false);

  const handleThemeChange = async (theme: 'light' | 'dark') => {
    if (theme === selectedTheme) return;
    
    setIsLoading(true);
    setSelectedTheme(theme);
    
    try {
      // Simulate a small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Update theme in Redux store
      dispatch(setPreferences({ theme }));
      
      Alert.alert(
        "Theme Updated!",
        `Successfully switched to ${theme} theme.`,
        [{ text: "OK" }]
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "Failed to update theme. Please try again.",
        [{ text: "OK" }]
      );
      // Revert selection on error
      setSelectedTheme(preferences.theme);
    } finally {
      setIsLoading(false);
    }
  };

  const ThemeOption = ({ 
    theme, 
    title, 
    description, 
    icon, 
    colors 
  }: {
    theme: 'light' | 'dark';
    title: string;
    description: string;
    icon: string;
    colors: { bg: string; border: string; text: string; accent: string };
  }) => {
    const isSelected = selectedTheme === theme;
    
    return (
      <TouchableOpacity
        className={`p-6 rounded-2xl border-2 mb-4 ${
          isSelected ? colors.border : 'border-gray-200'
        } ${colors.bg} shadow-sm`}
        onPress={() => handleThemeChange(theme)}
        disabled={isLoading}
        activeOpacity={0.8}
      >
        <View className="flex-row items-center">
          {/* Radio Button */}
          <View className={`w-6 h-6 rounded-full border-2 mr-4 ${
            isSelected ? 'border-blue-500' : 'border-gray-300'
          } items-center justify-center`}>
            {isSelected && (
              <View className="w-3 h-3 rounded-full bg-blue-500" />
            )}
          </View>
          
          {/* Icon */}
          <View className={`w-12 h-12 rounded-full ${colors.accent} items-center justify-center mr-4`}>
            <Ionicons name={icon as any} size={24} color="white" />
          </View>
          
          {/* Content */}
          <View className="flex-1">
            <Text className={`text-lg font-bold ${colors.text} mb-1`}>
              {title}
            </Text>
            <Text className={`text-sm ${isSelected ? 'text-blue-600' : 'text-gray-500'}`}>
              {description}
            </Text>
          </View>
          
          {/* Checkmark for selected */}
          {isSelected && (
            <View className="ml-2">
              <Ionicons name="checkmark-circle" size={24} color="#3B82F6" />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="px-6 pt-12 pb-8">
        {/* Header */}
        <View className="items-center mb-8">
          <View className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 items-center justify-center mb-4 shadow-lg">
            <Ionicons name="color-palette" size={32} color="white" />
          </View>
          <Text className="text-3xl font-bold text-gray-800 mb-2">
            Choose Theme
          </Text>
          <Text className="text-gray-500 text-center leading-6">
            Select your preferred theme to customize your app experience
          </Text>
        </View>

        {/* Current Theme Display */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-200">
          <View className="flex-row items-center">
            <Ionicons 
              name="settings-outline" 
              size={20} 
              color="#6B7280" 
              style={{ marginRight: 12 }}
            />
            <Text className="text-gray-600 font-medium">Current Theme:</Text>
            <Text className="text-blue-600 font-bold ml-2 capitalize">
              {preferences.theme}
            </Text>
          </View>
        </View>

        {/* Theme Options */}
        <View className="mb-8">
          <Text className="text-xl font-bold text-gray-800 mb-6">
            Available Themes
          </Text>
          
          <ThemeOption
            theme="light"
            title="Light Theme"
            description="Clean and bright interface with light colors"
            icon="sunny"
            colors={{
              bg: 'bg-yellow-50',
              border: 'border-yellow-400',
              text: 'text-gray-800',
              accent: 'bg-yellow-500'
            }}
          />
          
          <ThemeOption
            theme="dark"
            title="Dark Theme"
            description="Easy on the eyes with dark colors and accents"
            icon="moon"
            colors={{
              bg: 'bg-gray-800',
              border: 'border-gray-600',
              text: 'text-white',
              accent: 'bg-gray-700'
            }}
          />
        </View>

        {/* Theme Preview */}
        <View className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <Text className="text-lg font-bold text-gray-800 mb-4">
            Preview
          </Text>
          <View className={`p-4 rounded-lg ${
            selectedTheme === 'light' ? 'bg-gray-50' : 'bg-gray-800'
          }`}>
            <Text className={`font-semibold mb-2 ${
              selectedTheme === 'light' ? 'text-gray-800' : 'text-white'
            }`}>
              Sample Content
            </Text>
            <Text className={`text-sm ${
              selectedTheme === 'light' ? 'text-gray-600' : 'text-gray-300'
            }`}>
              This is how your {selectedTheme} theme will look in the app.
            </Text>
          </View>
        </View>

        {/* Loading Indicator */}
        {isLoading && (
          <View className="items-center mt-6">
            <View className="flex-row items-center bg-blue-50 px-4 py-3 rounded-full">
              <View className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-3" />
              <Text className="text-blue-600 font-medium">
                Applying theme...
              </Text>
            </View>
          </View>
        )}

        {/* Info Box */}
        <View className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <View className="flex-row items-start">
            <Ionicons 
              name="information-circle" 
              size={20} 
              color="#3B82F6" 
              style={{ marginRight: 12, marginTop: 2 }}
            />
            <View className="flex-1">
              <Text className="text-blue-800 font-semibold mb-1">
                Theme Settings
              </Text>
              <Text className="text-blue-700 text-sm leading-5">
                Your theme preference will be saved and applied across the entire app. 
                You can change it anytime from this screen.
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default EditTheme;
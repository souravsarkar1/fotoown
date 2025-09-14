import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../store/slices/authSlice';
import { RootState } from '../store/store';

interface LoginScreenProps {
  onLoginSuccess?: () => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  //@ts-ignore
  const theme = useSelector((state: RootState) => state.user?.preferences?.theme || 'light');
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  console.log(isAuthenticated);
  const isDark = theme === 'dark';

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock successful login
      const mockUser = {
        id: Date.now(),
        name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
        email: email,
        avatar: `https://api.dicebear.com/7.x/avataaars/png?seed=${email}`,
        joinDate: new Date().toISOString(),
      };

      const mockToken = 'mock-jwt-token-' + Date.now();

      dispatch(login({
        user: mockUser,
        token: mockToken,
      }));

      onLoginSuccess?.();
      router.push("/(tabs)/gallery");
    } catch (error) {
      Alert.alert('Login Failed', 'Please check your credentials and try again');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setEmail('demo@fotoowl.com');
    setPassword('demo123');
    setTimeout(() => handleLogin(), 100);
  };



 useEffect(() => {
  if (isAuthenticated) {
    router.navigate("/(tabs)/gallery");
  }
 },[isAuthenticated, router]); 
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-white'}`}
      >
        <View className="flex-1 justify-center px-6 py-8">
          {/* Header */}
          <View className="items-center mb-8">
            <View className={`w-20 h-20 rounded-full items-center justify-center mb-4 ${
              isDark ? 'bg-blue-600' : 'bg-blue-500'
            }`}>
              <Text className="text-white text-2xl font-bold">FO</Text>
            </View>
            <Text className={`text-3xl font-bold mb-2 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Welcome Back
            </Text>
            <Text className={`text-base text-center ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Sign in to access your photo gallery
            </Text>
          </View>

          {/* Login Form */}
          <View className="space-y-4">
            {/* Email Input */}
            <View>
              <Text className={`text-sm font-medium mb-2 ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Email Address
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                className={`w-full px-4 py-4 rounded-xl border text-base ${
                  isDark 
                    ? 'bg-gray-800 border-gray-700 text-white' 
                    : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}
                accessibilityLabel="Email input"
                accessibilityHint="Enter your email address"
              />
            </View>

            {/* Password Input */}
            <View>
              <Text className={`text-sm font-medium mb-2 ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Password
              </Text>
              <View className="relative">
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                  secureTextEntry={!showPassword}
                  className={`w-full px-4 py-4 pr-12 rounded-xl border text-base ${
                    isDark 
                      ? 'bg-gray-800 border-gray-700 text-white' 
                      : 'bg-gray-50 border-gray-200 text-gray-900'
                  }`}
                  accessibilityLabel="Password input"
                  accessibilityHint="Enter your password"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-4"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Text className={`text-sm ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`}>
                    {showPassword ? 'Hide' : 'Show'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Forgot Password */}
            <TouchableOpacity 
              className="self-end"
              onPress={() => Alert.alert('Reset Password', 'Password reset feature coming soon!')}
            >
              <Text className={`text-sm ${
                isDark ? 'text-blue-400' : 'text-blue-600'
              }`}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              onPress={handleLogin}
              disabled={isLoading}
              className={`w-full py-4 rounded-xl items-center justify-center mt-6 ${
                isLoading || !email.trim() || !password.trim()
                  ? isDark ? 'bg-gray-700' : 'bg-gray-300'
                  : isDark ? 'bg-blue-600' : 'bg-blue-500'
              }`}
              accessibilityLabel="Login button"
              accessibilityHint="Tap to sign in to your account"
            >
              {isLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-white text-base font-semibold">
                  Sign In
                </Text>
              )}
            </TouchableOpacity>

            {/* Demo Login */}
            <TouchableOpacity
              onPress={handleDemoLogin}
              disabled={isLoading}
              className={`w-full py-4 rounded-xl items-center justify-center border ${
                isDark 
                  ? 'border-gray-700 bg-gray-800' 
                  : 'border-gray-300 bg-white'
              }`}
            >
              <Text className={`text-base font-medium ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>
                Try Demo Account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View className="mt-8 items-center">
            <Text className={`text-sm text-center ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Don't have an account?{' '}
              <Text 
                className={`${isDark ? 'text-blue-400' : 'text-blue-600'} font-medium`}
                onPress={() => Alert.alert('Sign Up', 'Registration feature coming soon!')}
              >
                Sign Up
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
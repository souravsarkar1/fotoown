import { updateUser } from '@/store/slices/authSlice'; // Import your updateUser action
import { Ionicons } from '@expo/vector-icons'; // If using Expo
import React, { useState } from "react";
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

interface RootState {
  auth: {
    user: {
      id: number;
      name: string;
      email: string;
      avatar?: string;
      joinDate: string;
    } | null;
  };
}

const ProfileEditing = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({
    name: "",
    email: "",
  });

  // Email validation
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Form validation
  const validateForm = () => {
    const newErrors = { name: "", email: "" };
    let isValid = true;

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
      isValid = false;
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
      isValid = false;
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update user in Redux store
      dispatch(updateUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
      }));

      Alert.alert(
        "Success!",
        "Your profile has been updated successfully.",
        [{ text: "OK" }]
      );
    } catch (error) {
      Alert.alert(
        "Error",
        "Failed to update profile. Please try again.",
        [{ text: "OK" }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form to original values
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });
    setErrors({ name: "", email: "" });
  };

  const isFormChanged = formData.name !== user?.name || formData.email !== user?.email;

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-gray-50"
    >
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View className="flex-1 px-6 pt-12">
          {/* Header */}
          <View className="items-center mb-8">
            <View className="relative mb-4">
              {user?.avatar ? (
                <Image 
                  source={{ uri: user.avatar }} 
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                />
              ) : (
                <View className="w-24 h-24 rounded-full bg-blue-500 items-center justify-center border-4 border-white shadow-lg">
                  <Ionicons name="person" size={40} color="white" />
                </View>
              )}
              <TouchableOpacity className="absolute -bottom-2 -right-2 bg-blue-500 rounded-full p-2 shadow-md">
                <Ionicons name="camera" size={16} color="white" />
              </TouchableOpacity>
            </View>
            <Text className="text-2xl font-bold text-gray-800 mb-2">
              Edit Profile
            </Text>
            <Text className="text-gray-500 text-center">
              Update your personal information
            </Text>
          </View>

          {/* Form */}
          <View className="space-y-6">
            {/* Name Input */}
            <View>
              <Text className="text-sm font-semibold text-gray-700 mb-2">
                Full Name
              </Text>
              <View className={`flex-row items-center bg-white rounded-xl px-4 py-4 shadow-sm border ${
                errors.name ? 'border-red-300' : 'border-gray-200'
              }`}>
                <Ionicons 
                  name="person-outline" 
                  size={20} 
                  color="#6B7280" 
                  style={{ marginRight: 12 }}
                />
                <TextInput
                  className="flex-1 text-gray-800 text-base"
                  value={formData.name}
                  onChangeText={(text) => {
                    setFormData({ ...formData, name: text });
                    if (errors.name) setErrors({ ...errors, name: "" });
                  }}
                  placeholder="Enter your full name"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="words"
                />
              </View>
              {errors.name ? (
                <Text className="text-red-500 text-sm mt-1 ml-1">
                  {errors.name}
                </Text>
              ) : null}
            </View>

            {/* Email Input */}
            <View>
              <Text className="text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </Text>
              <View className={`flex-row items-center bg-white rounded-xl px-4 py-4 shadow-sm border ${
                errors.email ? 'border-red-300' : 'border-gray-200'
              }`}>
                <Ionicons 
                  name="mail-outline" 
                  size={20} 
                  color="#6B7280" 
                  style={{ marginRight: 12 }}
                />
                <TextInput
                  className="flex-1 text-gray-800 text-base"
                  value={formData.email}
                  onChangeText={(text) => {
                    setFormData({ ...formData, email: text });
                    if (errors.email) setErrors({ ...errors, email: "" });
                  }}
                  placeholder="Enter your email address"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              {errors.email ? (
                <Text className="text-red-500 text-sm mt-1 ml-1">
                  {errors.email}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Action Buttons */}
          <View className="mt-12 space-y-4 gap-y-4">
            <TouchableOpacity
              className={`py-4 rounded-xl shadow-lg ${
                isFormChanged && !isLoading
                  ? 'bg-blue-500 active:bg-blue-600'
                  : 'bg-gray-300'
              }`}
              onPress={handleSave}
              disabled={!isFormChanged || isLoading}
              activeOpacity={0.8}
            >
              <View className="flex-row items-center justify-center">
                {isLoading ? (
                  <>
                    <View className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    <Text className="text-white font-semibold text-base">
                      Saving...
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="checkmark" size={20} color="white" style={{ marginRight: 8 }} />
                    <Text className="text-white font-semibold text-base">
                      Save Changes
                    </Text>
                  </>
                )}
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              className="py-4 rounded-xl bg-white border border-gray-200 shadow-sm active:bg-gray-50"
              onPress={handleCancel}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <View className="flex-row items-center justify-center">
                <Ionicons name="close" size={20} color="#6B7280" style={{ marginRight: 8 }} />
                <Text className="text-gray-700 font-semibold text-base">
                  Cancel
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* User Info */}
          {user?.joinDate && (
            <View className="mt-8 pt-6 border-t border-gray-200">
              <Text className="text-center text-sm text-gray-500">
                Member since {new Date(user.joinDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ProfileEditing;
import * as FileSystem from 'expo-file-system';
import { Image } from "expo-image";
import * as MediaLibrary from 'expo-media-library';
import { router, useLocalSearchParams } from "expo-router";
import * as Sharing from 'expo-sharing';
import { ArrowLeft, Calendar, Download, HardDrive, Image as ImageIcon, Share } from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import ImageView from "react-native-image-viewing";

export default function PhotoScreen() {
  const { data } = useLocalSearchParams<{ data?: string }>();
  const photo = data ? JSON.parse(data) : null;
  const [isVisible, setIsVisible] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      
      // Request media library permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant permission to save images to your photo library.'
        );
        return;
      }

      const imageUri = photo.high_url || photo.med_url || photo.img_url;
      
      // Get file extension from mime type or URL
      const getFileExtension = (mimeType: string, url: string) => {
        if (mimeType) {
          const ext = mimeType.split('/')[1];
          return ext === 'jpeg' ? 'jpg' : ext;
        }
        // Fallback to extracting from URL
        const urlExt = url.split('.').pop()?.split('?')[0];
        return urlExt || 'jpg';
      };

      const fileExtension = getFileExtension(photo.mime_type, imageUri);
      const fileName = `${photo.name || 'photo'}.${fileExtension}`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      // Download the image
      const downloadResult = await FileSystem.downloadAsync(imageUri, fileUri);
      
      if (downloadResult.status === 200) {
        // Save to media library
        const asset = await MediaLibrary.createAssetAsync(downloadResult.uri);
        
        // Optionally, create an album and add the asset to it
        const albumName = 'Downloaded Photos';
        let album = await MediaLibrary.getAlbumAsync(albumName);
        
        if (!album) {
          album = await MediaLibrary.createAlbumAsync(albumName, asset, false);
        } else {
          await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
        }

        Alert.alert(
          '✅ Download Complete',
          `Image saved to ${albumName} album in your photo library.`,
          [{ text: 'OK' }]
        );
      } else {
        throw new Error('Download failed');
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert(
        '❌ Download Failed',
        'There was an error downloading the image. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    try {
      setIsSharing(true);
      const imageUri = photo.high_url || photo.med_url || photo.img_url;
      
      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert(
          'Sharing Not Available',
          'Sharing is not available on this device.'
        );
        return;
      }

      // For better sharing experience, download the image first
      const getFileExtension = (mimeType: string, url: string) => {
        if (mimeType) {
          const ext = mimeType.split('/')[1];
          return ext === 'jpeg' ? 'jpg' : ext;
        }
        const urlExt = url.split('.').pop()?.split('?')[0];
        return urlExt || 'jpg';
      };

      const fileExtension = getFileExtension(photo.mime_type, imageUri);
      const fileName = `${photo.name || 'shared_photo'}.${fileExtension}`;
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

      // Download to cache for sharing
      const downloadResult = await FileSystem.downloadAsync(imageUri, fileUri);
      
      if (downloadResult.status === 200) {
        await Sharing.shareAsync(downloadResult.uri, {
          mimeType: photo.mime_type || 'image/jpeg',
          dialogTitle: `Share ${photo.name || 'Photo'}`,
          UTI: photo.mime_type || 'public.jpeg'
        });
      } else {
        // Fallback to sharing the URL directly
        await Sharing.shareAsync(imageUri, {
          dialogTitle: `Share ${photo.name || 'Photo'}`
        });
      }
    } catch (error) {
      console.error('Share error:', error);
      Alert.alert(
        '❌ Share Failed',
        'There was an error sharing the image. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsSharing(false);
    }
  };

  if (!photo) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <View className="bg-white p-8 rounded-2xl shadow-lg mx-4">
          <View className="w-16 h-16 bg-gray-100 rounded-full items-center justify-center mb-4 self-center">
            <ImageIcon size={32} color="#9CA3AF" />
          </View>
          <Text className="text-lg font-semibold text-gray-800 text-center mb-2">
            No Photo Found
          </Text>
          <Text className="text-gray-500 text-center">
            The photo data is not available
          </Text>
        </View>
      </View>
    );
  }

  const formatFileSize = (bytes: number) => (bytes / 1024 / 1024).toFixed(2) + ' MB';
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const imageUri = photo.high_url || photo.med_url || photo.img_url;

  // Image array for the viewer
  const images = [
    {
      uri: imageUri,
    }
  ];

  const openFullScreen = () => {
    setIsVisible(true);
  };

  const closeFullScreen = () => {
    setIsVisible(false);
  };

  const screenWidth = Dimensions.get('window').width;

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <View className="flex-1 bg-white">
        {/* Header with Actions */}
        <View className="bg-white border-b border-gray-100 px-4 py-3">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 rounded-full bg-gray-50 items-center justify-center">
              <ArrowLeft size={20} color="#374151" />
            </TouchableOpacity>
            
            <View className="flex-row space-x-3">
              <TouchableOpacity 
                className={`flex-row items-center px-4 py-2.5 rounded-full ${
                  isDownloading ? 'bg-gray-100' : 'bg-blue-50'
                } ${isDownloading ? 'opacity-50' : ''}`}
                onPress={handleDownload}
                disabled={isDownloading}
              >
                {isDownloading ? (
                  <ActivityIndicator size="small" color="#3B82F6" className="mr-2" />
                ) : (
                  <Download size={18} color="#3B82F6" />
                )}
                <Text className={`ml-2 font-medium ${
                  isDownloading ? 'text-gray-500' : 'text-blue-600'
                }`}>
                  {isDownloading ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                className={`flex-row items-center px-4 py-2.5 rounded-full ${
                  isSharing ? 'bg-gray-100' : 'bg-emerald-50'
                } ${isSharing ? 'opacity-50' : ''}`}
                onPress={handleShare}
                disabled={isSharing}
              >
                {isSharing ? (
                  <ActivityIndicator size="small" color="#10B981" className="mr-2" />
                ) : (
                  <Share size={18} color="#10B981" />
                )}
                <Text className={`ml-2 font-medium ${
                  isSharing ? 'text-gray-500' : 'text-emerald-600'
                }`}>
                  {isSharing ? 'Sharing...' : 'Share'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Hero Image Section */}
          <View className="relative">
            <TouchableOpacity onPress={openFullScreen} activeOpacity={0.95}>
              <Image
                source={{ uri: imageUri }}
                style={{ width: screenWidth, height: screenWidth * 0.8 }}
                className="bg-gray-100"
                contentFit="cover"
              />
              
              {/* Gradient Overlay */}
              <View className="absolute inset-0 bg-black/10" />
              
              {/* Tap Hint */}
              <View className="absolute bottom-4 right-4 bg-black/70 px-3 py-1.5 rounded-full">
                <Text className="text-white text-xs font-medium">
                  Tap to expand
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Content Section */}
          <View className="px-6 py-6">
            {/* Title */}
            <View className="mb-6">
              <Text className="text-2xl font-bold text-gray-900 mb-2">
                {photo.name || 'Untitled Photo'}
              </Text>
              <View className="w-12 h-1 bg-blue-500 rounded-full" />
            </View>

            {/* Info Cards Grid */}
            <View className="space-y-4">
              {/* Dimensions Card */}
              <View className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-2xl border border-purple-100">
                <View className="flex-row items-center mb-2">
                  <View className="w-8 h-8 bg-purple-100 rounded-lg items-center justify-center mr-3">
                    <ImageIcon size={16} color="#8B5CF6" />
                  </View>
                  <Text className="text-sm font-semibold text-purple-700 uppercase tracking-wider">
                    Dimensions
                  </Text>
                </View>
                <Text className="text-xl font-bold text-gray-900">
                  {photo.width} × {photo.height} px
                </Text>
                <Text className="text-sm text-gray-600 mt-1">
                  {(photo.width / photo.height).toFixed(2)}:1 aspect ratio
                </Text>
              </View>

              {/* File Size Card */}
              <View className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-2xl border border-blue-100">
                <View className="flex-row items-center mb-2">
                  <View className="w-8 h-8 bg-blue-100 rounded-lg items-center justify-center mr-3">
                    <HardDrive size={16} color="#3B82F6" />
                  </View>
                  <Text className="text-sm font-semibold text-blue-700 uppercase tracking-wider">
                    File Size
                  </Text>
                </View>
                <Text className="text-xl font-bold text-gray-900">
                  {formatFileSize(photo.size)}
                </Text>
                <Text className="text-sm text-gray-600 mt-1">
                  {photo.mime_type || 'Unknown format'}
                </Text>
              </View>

              {/* Date Created Card */}
              <View className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-2xl border border-emerald-100">
                <View className="flex-row items-center mb-2">
                  <View className="w-8 h-8 bg-emerald-100 rounded-lg items-center justify-center mr-3">
                    <Calendar size={16} color="#10B981" />
                  </View>
                  <Text className="text-sm font-semibold text-emerald-700 uppercase tracking-wider">
                    Created
                  </Text>
                </View>
                <Text className="text-xl font-bold text-gray-900">
                  {formatDate(photo.create_time)}
                </Text>
                <Text className="text-sm text-gray-600 mt-1">
                  {new Date(photo.create_time).toLocaleDateString('en-US', { weekday: 'long' })}
                </Text>
              </View>
            </View>

            {/* Additional Info Section */}
            <View className="mt-8 p-6 bg-gray-50 rounded-2xl">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Technical Details
              </Text>
              <View className="space-y-3">
                <View className="flex-row justify-between">
                  <Text className="text-gray-600">Format</Text>
                  <Text className="font-medium text-gray-900">
                    {photo.mime_type?.toUpperCase() || 'Unknown'}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-gray-600">Resolution</Text>
                  <Text className="font-medium text-gray-900">
                    {(photo.width * photo.height / 1000000).toFixed(1)}MP
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-gray-600">Color Space</Text>
                  <Text className="font-medium text-gray-900">RGB</Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Full Screen Image Viewer */}
        <ImageView
          images={images}
          imageIndex={0}
          visible={isVisible}
          onRequestClose={closeFullScreen}
          swipeToCloseEnabled={true}
          doubleTapToZoomEnabled={true}
          presentationStyle="overFullScreen"
          animationType="fade"
        />
      </View>
    </>
  );
}
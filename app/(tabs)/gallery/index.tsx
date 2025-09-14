import { getAllPhoto } from "@/apicalls/galleryApiCall";
import AppHeader from "@/components/AppHeader";
import { SearchComponent } from "@/components/SearchComponet";
import { RootState } from "@/store/store";
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { Image } from "expo-image";
import { router } from "expo-router";
import {
    AlertCircle,
    Camera,
    Heart,
    RefreshCw,
    WifiOff
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    RefreshControl,
    SafeAreaView,
    Text,
    TouchableOpacity,
    View
} from "react-native";

import { useSelector } from "react-redux";

// TypeScript interfaces based on the API response
interface PhotoItem {
    id: number;
    event_id: number;
    name: string;
    mime_type: string;
    width: number;
    height: number;
    img_url: string;
    thumbnail_url: string;
    med_url: string;
    high_url: string;
    size: number;
    create_time: string;
    update_time: string;
    collaborator_name?: string;
    note?: string;
    path_dict: {
        img_url: string;
        thumbnail_url: string;
        med_url: string;
        high_url: string;
    };
}

interface ApiResponse {
    data: {
        image_list: PhotoItem[];
        total_count?: number;
        page?: number;
        page_size?: number;
    };
    success: boolean;
    message?: string;
}

// Screen dimensions
const { width: screenWidth } = Dimensions.get('window');
const numColumns = 2;
const itemSpacing = 8;
const itemWidth = (screenWidth - (numColumns + 1) * itemSpacing) / numColumns;

// Constants for pagination
const PAGE_SIZE = 20;

// Skeleton loader component
const SkeletonItem = ({ isDark = false }: { isDark: boolean }) => (
    <View
        className={`rounded-xl mb-2 ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}
        style={{ width: itemWidth, height: itemWidth * 1.2 }}
    >
        <View className={`flex-1 rounded-xl ${isDark ? 'bg-gray-700' : 'bg-gray-300'
            }`} />
    </View>
);

// Photo grid item component
const PhotoGridItem = React.memo(({
    item,
    onPress,
    isDark
}: {
    item: PhotoItem;
    onPress: (item: PhotoItem) => void;
    isDark: boolean;
}) => {
    const [imageLoading, setImageLoading] = useState(true);
    const [imageError, setImageError] = useState(false);
    const handleImageLoad = () => {
        setImageLoading(false);
        setImageError(false);
    };
    const handleImageError = () => {
        setImageLoading(false);
        setImageError(true);
    };

    return (
        <TouchableOpacity
            onPress={() => onPress(item)}
            className="mb-2"
            style={{ width: itemWidth }}
            accessibilityRole="button"
            accessibilityLabel={`Photo ${item.name}`}
        >
            <View
                className={`rounded-xl overflow-hidden ${isDark ? 'bg-gray-800' : 'bg-gray-100'
                    }`}
                style={{
                    height: itemWidth * 1.2,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: isDark ? 0.3 : 0.1,
                    shadowRadius: 4,
                    elevation: 3,
                }}
            >
                {/* Loading skeleton */}
                {imageLoading && (
                    <View className={`absolute inset-0 ${isDark ? 'bg-gray-700' : 'bg-gray-200'
                        } `} />
                )}

                {/* Error state */}
                {imageError && (
                    <View className={`absolute inset-0 items-center justify-center ${isDark ? 'bg-gray-800' : 'bg-gray-200'
                        }`}>
                        <AlertCircle
                            size={24}
                            color={isDark ? '#9CA3AF' : '#6B7280'}
                        />
                        <Text className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                            Failed to load
                        </Text>
                    </View>
                )}

                {/* Main image */}
                <Image
                    source={{ uri: item.path_dict.high_url }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                    transition={200}
                    onLoad={handleImageLoad}
                    onError={handleImageError}
                    cachePolicy="memory-disk"
                    placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
                />

                {/* Overlay gradient */}
                <View className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

                {/* Photo info overlay */}
                <View className="absolute bottom-0 left-0 right-0 p-2">
                    <Text
                        className="text-white text-xs font-medium"
                        numberOfLines={1}
                    >
                        {item.name.replace('.jpg', '').replace('.webp', '')}
                    </Text>
                    <Text className="text-white/70 text-xs">
                        {(item.size / 1024 / 1024).toFixed(1)} MB
                    </Text>
                </View>

                {/* Favorite indicator (placeholder for future implementation) */}
                <View className="absolute top-2 right-2">
                    <View className="w-6 h-6 rounded-full bg-black/30 items-center justify-center">
                        <Heart size={12} color="white" fill="transparent" />
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
});

// Loading footer component
const LoadingFooter = ({ isDark }: { isDark: boolean }) => (
    <View className="py-6 items-center">
        <ActivityIndicator
            size="small"
            color={isDark ? '#60A5FA' : '#3B82F6'}
        />
        <Text className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Loading more photos...
        </Text>
    </View>
);

// Empty state component
const EmptyState = ({ isDark, onRetry }: { isDark: boolean; onRetry: () => void }) => (
    <View className="flex-1 items-center justify-center px-6 py-12">
        <Camera
            size={64}
            color={isDark ? '#9CA3AF' : '#6B7280'}
        />
        <Text className={`text-lg font-semibold mt-4 ${isDark ? 'text-white' : 'text-gray-900'
            }`}>
            No Photos Found
        </Text>
        <Text className={`text-center mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
            We couldn't find any photos in this gallery. Try refreshing or check your connection.
        </Text>
        <TouchableOpacity
            onPress={onRetry}
            className="mt-6 bg-blue-500 px-6 py-3 rounded-lg"
        >
            <Text className="text-white font-semibold">Try Again</Text>
        </TouchableOpacity>
    </View>
);

// Error state component
const ErrorState = ({ isDark, onRetry, error }: {
    isDark: boolean;
    onRetry: () => void;
    error: string;
}) => (
    <View className="flex-1 items-center justify-center px-6 py-12">
        <AlertCircle
            size={64}
            color={isDark ? '#EF4444' : '#DC2626'}
        />
        <Text className={`text-lg font-semibold mt-4 ${isDark ? 'text-white' : 'text-gray-900'
            }`}>
            Something went wrong
        </Text>
        <Text className={`text-center mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>
            {error}
        </Text>
        <TouchableOpacity
            onPress={onRetry}
            className="mt-6 bg-blue-500 px-6 py-3 rounded-lg flex-row items-center"
        >
            <RefreshCw size={16} color="white" />
            <Text className="text-white font-semibold ml-2">Retry</Text>
        </TouchableOpacity>
    </View>
);

const FotoOwl = () => {
    // State for photos and pagination
    const [photos, setPhotos] = useState<PhotoItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isOnline, setIsOnline] = useState(true);
    const [currentPage, setCurrentPage] = useState(0);
    const [hasMorePhotos, setHasMorePhotos] = useState(true);
    const [totalPhotos, setTotalPhotos] = useState(0);

    // Search related states
    const searchBottomSheetRef = useRef(null);
    const snapPoints = useMemo(() => ['10%'], []);

    const [searchQuery, setSearchQuery] = useState('');
    const [recentSearches, setRecentSearches] = useState<string[]>([
        'sunset', 'landscape', 'portrait', 'nature', 'vacation'
    ]);
    const [filteredPhotos, setFilteredPhotos] = useState<PhotoItem[]>([]);

    // Redux selectors
    // @ts-ignore
    const theme = useSelector((state: RootState) => state.user?.preferences?.theme || 'light');
    const isDark = theme === 'dark';
    const handleThemeBottomSheetChanges = useCallback((index: number) => {
        console.log('Theme bottom sheet changed to index:', index);
    }, []);
    // Fetch photos function with pagination
    const fetchPhotos = useCallback(async (page = 0, isRefresh = false, isLoadMore = false) => {
        // Prevent multiple simultaneous requests
        if (loadingMore && !isRefresh) {
            return;
        }

        try {
            if (isRefresh) {
                setRefreshing(true);
            } else if (isLoadMore) {
                setLoadingMore(true);
            } else if (page === 0) {
                setLoading(true);
            }

            setError(null);


            const apiResponse: ApiResponse = await getAllPhoto(page, PAGE_SIZE);

            if (apiResponse && apiResponse.data?.image_list) {
                const newPhotos = apiResponse.data.image_list;
                const totalCount = apiResponse.data.total_count || newPhotos.length;


                if (isRefresh || page === 0) {
                    // Fresh load or refresh
                    setPhotos(newPhotos);
                    setCurrentPage(1); // Next page to load
                    setTotalPhotos(totalCount);
                    setHasMorePhotos(newPhotos.length === PAGE_SIZE);
                } else {
                    // Load more - append to existing photos
                    setPhotos(prevPhotos => {
                        const existingIds = new Set(prevPhotos.map(photo => photo.id));
                        const uniqueNewPhotos = newPhotos.filter(photo => !existingIds.has(photo.id));
                        const updatedPhotos = [...prevPhotos, ...uniqueNewPhotos];
                        return updatedPhotos;
                    });
                    setCurrentPage(page + 1); // Next page to load
                    setHasMorePhotos(newPhotos.length === PAGE_SIZE);
                }

                setIsOnline(true);

            } else {
                throw new Error(apiResponse?.message || 'Failed to fetch photos');
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Network error occurred';
            setError(errorMessage);
            setIsOnline(false);

            // Only show error if it's the first load
            if (page === 0 && photos.length === 0) {
                setHasMorePhotos(false);
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [photos.length, loadingMore]);

    // Initial load
    useEffect(() => {
        fetchPhotos(0);
    }, []);

    // Handle load more
    const handleLoadMore = useCallback(() => {

        if (!loadingMore && hasMorePhotos && !loading && !refreshing) {
            fetchPhotos(currentPage, false, true);
        } else {
        }
    }, [currentPage, loadingMore, hasMorePhotos, loading, refreshing, fetchPhotos]);

    // Handle refresh
    const handleRefresh = useCallback(() => {
        setHasMorePhotos(true);
        setCurrentPage(0);
        fetchPhotos(0, true);
    }, [fetchPhotos]);

    // Search functionality
    const handleSearch = useCallback((query: string) => {
        if (query.trim()) {
            const filtered = photos.filter(photo =>
                photo.name.toLowerCase().includes(query.toLowerCase()) ||
                photo.collaborator_name?.toLowerCase().includes(query.toLowerCase()) ||
                photo.note?.toLowerCase().includes(query.toLowerCase())
            );
            setFilteredPhotos(filtered);

            // Add to recent searches if not already there
            if (!recentSearches.includes(query)) {
                setRecentSearches(prev => [query, ...prev.slice(0, 4)]);
            }
        } else {
            setFilteredPhotos([]);
        }
    }, [photos, recentSearches]);

    const handleRecentSearchPress = useCallback((search: string) => {
        setSearchQuery(search);
        handleSearch(search);
    }, [handleSearch]);

    const handleClearRecentSearches = useCallback(() => {
        setRecentSearches([]);
    }, []);

    const closeSearchSheet = useCallback(() => {
        // @ts-ignore
        searchBottomSheetRef.current?.close();
        setSearchQuery('');
        setFilteredPhotos([]);
    }, []);

    // Handle photo press
    const handlePhotoPress = useCallback((item: PhotoItem) => {
        router.push({
            pathname: "/gallery/[photoId]",
            params: {
                photoId: item.id,
                data: JSON.stringify(item)
            },
        });
    }, []);

    // Render item for FlatList
    const renderItem = useCallback(({ item }: { item: PhotoItem }) => (
        <PhotoGridItem
            item={item}
            onPress={handlePhotoPress}
            isDark={isDark}
        />
    ), [handlePhotoPress, isDark]);

    // Key extractor
    const keyExtractor = useCallback((item: PhotoItem) => item.id.toString(), []);

    // Footer component - only show loading, no end state
    const renderFooter = useCallback(() => {
        if (loadingMore) {
            return <LoadingFooter isDark={isDark} />;
        }
        return null;
    }, [loadingMore, isDark]);

    // Memoized skeleton items for initial loading
    const skeletonItems = useMemo(() =>
        Array.from({ length: 8 }, (_, index) => ({ id: `skeleton-${index}` })),
        []
    );

    // Column wrapper style
    const columnWrapperStyle = useMemo(() => ({
        justifyContent: "space-between" as const,
        paddingHorizontal: itemSpacing / 2,
    }), []);

    // Loading state - initial load
    if (loading && photos.length === 0) {
        return (
            <SafeAreaView className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
                <AppHeader title="Gallery" showMenu={false} showBackButton={false} showSearch={false} />
                <View className="flex-1 px-2 pt-4">
                    <FlatList
                        data={skeletonItems}
                        renderItem={() => <SkeletonItem isDark={isDark} />}
                        numColumns={numColumns}
                        columnWrapperStyle={columnWrapperStyle}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 20 }}
                    />
                </View>
            </SafeAreaView>
        );
    }

    // Error state - only show if no photos and error
    if (error && photos.length === 0) {
        return (
            <SafeAreaView className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
                <AppHeader title="Gallery" />
                <ErrorState
                    isDark={isDark}
                    onRetry={() => fetchPhotos(0)}
                    error={error}
                />
            </SafeAreaView>
        );
    }

    // Main render
    return (
        <SafeAreaView className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
            <AppHeader
                title={`Gallery`}
                showSearch={true}
                showFilter={true}
                currentView="grid"
                // @ts-ignore
                onSearchPress={() => searchBottomSheetRef.current?.expand()}
                onFilterPress={() => Alert.alert('Filter', 'Filter functionality coming soon!')}
            />

            {/* Connection status */}
            {!isOnline && (
                <View className={`px-4 py-2 ${isDark ? 'bg-red-900' : 'bg-red-100'} flex-row items-center`}>
                    <WifiOff size={16} color={isDark ? '#FCA5A5' : '#DC2626'} />
                    <Text className={`ml-2 text-sm ${isDark ? 'text-red-200' : 'text-red-800'
                        }`}>
                        You're offline. Showing cached photos.
                    </Text>
                </View>
            )}

            {/* Photo grid */}
            {photos.length === 0 ? (
                <EmptyState isDark={isDark} onRetry={() => fetchPhotos(0)} />
            ) : (
                <FlatList
                    data={photos}
                    renderItem={renderItem}
                    keyExtractor={keyExtractor}
                    numColumns={numColumns}
                    columnWrapperStyle={columnWrapperStyle}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingHorizontal: itemSpacing / 2,
                        paddingBottom: 120 // Extra padding for tab bar and footer
                    }}

                    // Refresh control
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            tintColor={isDark ? '#60A5FA' : '#3B82F6'}
                            colors={[isDark ? '#60A5FA' : '#3B82F6']}
                        />
                    }

                    // Infinity scroll props
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.3} // Increased threshold
                    ListFooterComponent={renderFooter}

                    // Performance optimizations
                    removeClippedSubviews={true}
                    maxToRenderPerBatch={10}
                    updateCellsBatchingPeriod={50}
                    initialNumToRender={PAGE_SIZE}
                    windowSize={10}
                />
            )}

            {/* Search Bottom Sheet */}
            <BottomSheet
                ref={searchBottomSheetRef}
                index={-1}
                snapPoints={snapPoints}
                onChange={handleThemeBottomSheetChanges}
                enablePanDownToClose
                backgroundStyle={{
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20,
                }}
            >
                <BottomSheetView>

                    <SearchComponent
                        search={searchQuery}
                        setSearch={setSearchQuery}
                        onClose={closeSearchSheet}
                        placeholder="Search your photos..."
                        recentSearches={recentSearches}
                        onRecentSearchPress={handleRecentSearchPress}
                        onClearRecentSearches={handleClearRecentSearches}
                        suggestions={[
                            'birthday party', 'wedding', 'travel', 'food', 'architecture',
                            'family', 'friends', 'vacation', 'sunset', 'landscape'
                        ]}
                    />
                </BottomSheetView>

            </BottomSheet>
        </SafeAreaView>
    );
};

export default FotoOwl;
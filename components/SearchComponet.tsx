import { RootState } from "@/store/store";
import { Clock, Search, Trash2, X } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
    Dimensions,
    Keyboard,
    KeyboardAvoidingView,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { useSelector } from "react-redux";

interface SearchComponentProps {
    search: string;
    setSearch: (value: string) => void;
    onClose?: () => void;
    placeholder?: string;
    recentSearches?: string[];
    onRecentSearchPress?: (search: string) => void;
    onClearRecentSearches?: () => void;
    suggestions?: string[];
}

const { height: screenHeight } = Dimensions.get('window');

export const SearchComponent: React.FC<SearchComponentProps> = ({
    search,
    setSearch,
    onClose,
    placeholder = "Search photos...",
    recentSearches = ["sunset", "landscape", "portrait", "nature", "vacation"],
    onRecentSearchPress,
    onClearRecentSearches,
    suggestions = ["birthday party", "wedding", "travel", "food", "architecture", "family"]
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const inputRef = useRef<TextInput>(null);

    // Redux theme selector
    // @ts-ignore
    const theme = useSelector((state: RootState) => state.user?.preferences?.theme || 'light');
    const isDark = theme === 'dark';

    // Auto focus when component mounts
    useEffect(() => {
        const timer = setTimeout(() => {
            inputRef.current?.focus();
        }, 100);
        return () => clearTimeout(timer);
    }, []);

    // Filter suggestions based on current search
    const filteredSuggestions = suggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(search.toLowerCase()) &&
        suggestion.toLowerCase() !== search.toLowerCase()
    );

    const handleSearchChange = (text: string) => {
        setSearch(text);
        setShowSuggestions(text.length > 0);
    };

    const handleSuggestionPress = (suggestion: string) => {
        setSearch(suggestion);
        setShowSuggestions(false);
        Keyboard.dismiss();
    };

    const handleRecentSearchPress = (recentSearch: string) => {
        setSearch(recentSearch);
        setShowSuggestions(false);
        onRecentSearchPress?.(recentSearch);
    };

    const clearSearch = () => {
        setSearch("");
        setShowSuggestions(false);
        inputRef.current?.focus();
    };

    return (
        <KeyboardAvoidingView
            className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-white'}`}
            style={{ height: screenHeight - 100 }}
        >
            {/* Close Button */}
            <TouchableOpacity
                onPress={onClose}
                className="absolute right-0 top-0 m-4 p-2 rounded-full font-bold"
                activeOpacity={0.7}
                style={{ backgroundColor: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(255, 255, 255, 0.5)' }}
            >
                <Text style={{ fontSize: 18 }} className={`text-base font-medium ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                    X
                </Text>
            </TouchableOpacity>
            {/* Header with Search Bar */}
            <View style={{ marginTop: 40 }} className={`px-4 py-4 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                {/* Search Input Container */}
                <View className="relative">
                    <View
                        className={`flex-row items-center px-4 py-3 rounded-2xl ${isFocused
                                ? isDark
                                    ? 'bg-gray-800 border-2 border-blue-500'
                                    : 'bg-gray-50 border-2 border-blue-500'
                                : isDark
                                    ? 'bg-gray-800 border border-gray-700'
                                    : 'bg-gray-100 border border-gray-300'
                            }`}
                    >
                        {/* Search Icon */}
                        <Search
                            size={20}
                            color={isFocused ? '#3B82F6' : isDark ? '#9CA3AF' : '#6B7280'}
                            className="mr-1 transition-colors duration-200 ml-1"
                        />

                        {/* Text Input */}
                        <TextInput
                            ref={inputRef}
                            value={search}
                            onChangeText={handleSearchChange}
                            placeholder={placeholder}
                            placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                            className={`flex-1 text-base ${isDark ? 'text-white' : 'text-gray-900'} mb-1 ml-2`}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            autoCapitalize="none"
                            autoCorrect={false}
                            returnKeyType="search"
                            onSubmitEditing={() => {
                                setShowSuggestions(false);
                                Keyboard.dismiss();
                            }}
                        />

                        {/* Clear Button */}
                        {search.length > 0 && (
                            <TouchableOpacity
                                onPress={clearSearch}
                                className="ml-2 p-1"
                                activeOpacity={0.7}
                            >
                                <X size={18} color={isDark ? '#9CA3AF' : '#6B7280'} />
                            </TouchableOpacity>
                        )}
                    </View>


                </View>
            </View>

            {/* Search Results / Suggestions */}
            <ScrollView
                className="flex-1 px-4"
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* Live Suggestions */}
                {showSuggestions && filteredSuggestions.length > 0 && (
                    <View className="py-4">
                        <Text className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                            Suggestions
                        </Text>
                        {filteredSuggestions.slice(0, 5).map((suggestion, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => handleSuggestionPress(suggestion)}
                                className={`flex-row items-center py-3 px-3 rounded-xl mb-2 ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}
                                activeOpacity={0.7}
                            >
                                <Search size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                                <Text className={`ml-3 text-base ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    {suggestion}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Recent Searches */}
                {!showSuggestions && recentSearches.length > 0 && (
                    <View className="py-4">
                        <View className="flex-row items-center justify-between mb-3">
                            <Text className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                Recent Searches
                            </Text>
                            {onClearRecentSearches && (
                                <TouchableOpacity
                                    onPress={onClearRecentSearches}
                                    className="flex-row items-center"
                                    activeOpacity={0.7}
                                >
                                    <Trash2 size={14} color={isDark ? '#9CA3AF' : '#6B7280'} />
                                    <Text className={`ml-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        Clear
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {recentSearches.map((recent, index) => (
                            <TouchableOpacity
                                key={index}
                                onPress={() => handleRecentSearchPress(recent)}
                                className={`flex-row items-center py-3 px-3 rounded-xl mb-2 ${isDark ? 'bg-gray-800' : 'bg-gray-50'}`}
                                activeOpacity={0.7}
                            >
                                <Clock size={16} color={isDark ? '#9CA3AF' : '#6B7280'} />
                                <Text className={`ml-3 text-base flex-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    {recent}
                                </Text>
                                <X size={14} color={isDark ? '#6B7280' : '#9CA3AF'} />
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Popular Tags */}
                {!showSuggestions && (
                    <View className="py-4">
                        <Text className={`text-sm font-semibold mb-3 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                            Popular Tags
                        </Text>
                        <View className="flex-row flex-wrap">
                            {suggestions.slice(0, 8).map((tag, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => handleSuggestionPress(tag)}
                                    className={`px-4 py-2 rounded-full mr-2 mb-2 ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-gray-100 border border-gray-200'}`}
                                    activeOpacity={0.7}
                                >
                                    <Text className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                        #{tag}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {/* Empty State */}
                {showSuggestions && filteredSuggestions.length === 0 && search.length > 0 && (
                    <View className="py-12 items-center">
                        <Search size={48} color={isDark ? '#6B7280' : '#9CA3AF'} />
                        <Text className={`text-lg font-medium mt-4 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                            No suggestions found
                        </Text>
                        <Text className={`text-center mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            Try searching for something else
                        </Text>
                    </View>
                )}
            </ScrollView>
        </KeyboardAvoidingView>
    );
};
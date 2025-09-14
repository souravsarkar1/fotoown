import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

const GalleryLayout = () => {
  return (
    <GestureHandlerRootView>
    <Stack>
      <Stack.Screen 
        name="index" 
        options={{ title: "Gallery", headerShown: false }} 
      />
      <Stack.Screen 
        name="[photoId]" 
        options={{ title: "Photo", presentation: "modal" , headerShown: false }} 
      />
    </Stack>
    </GestureHandlerRootView>
  );
};

export default GalleryLayout;

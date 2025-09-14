import { Stack } from 'expo-router'
import React from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

const SettingLayout = () => {
  return (
    <GestureHandlerRootView>
    <Stack>
      <Stack.Screen name="index" options={{ title: "Settings", headerShown: false }} />
      <Stack.Screen name="profile" options={{ title: "Profile", presentation : "modal" }} />
      <Stack.Screen name="theme" options={{ title: "Theme", presentation : "modal" }} />
    </Stack>
    </GestureHandlerRootView>
  )
}

export default SettingLayout

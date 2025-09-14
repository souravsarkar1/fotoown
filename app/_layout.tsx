import { persistor, store } from "@/store/store";
import { Stack } from "expo-router";
import { Text, View } from "react-native";
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import "../global.css";
export default function RootLayout() {
  return (
    <Provider store={store}>
      <PersistGate
        loading={
          <View className="flex-1 justify-center items-center">
            <Text>Loading...</Text>
          </View>
        }
        persistor={persistor}
      >
        <Stack>
          <Stack.Screen name="index" options={{ title: "Home", headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }}/>
        </Stack>
      </PersistGate>
    </Provider>
  )
}

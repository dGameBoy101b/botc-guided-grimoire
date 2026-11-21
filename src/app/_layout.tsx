import Header from "@/components/header";
import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaView style={{ height: "100%", backgroundColor: "#E9E5D6" }}>
      <Stack screenOptions={{header:(props)=> <Header {...props}/> }}>
        <Stack.Screen name="player_names" options={{ title: "Players" }} />
      </Stack>
    </SafeAreaView>
  );
}

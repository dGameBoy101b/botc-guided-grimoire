import { parchmentYellow } from "@/components/colors";
import { GameStateProvider } from "@/components/game_state_provider";
import Header from "@/components/header";
import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaView style={{ height: "100%", backgroundColor: parchmentYellow }}>
      <GameStateProvider>
        <Stack screenOptions={{ header: (props) => <Header {...props} /> }}>
          <Stack.Screen name="player_names" options={{ title: "Players" }} />
          <Stack.Screen name="load_script" options={{ title: "Script" }} />
          <Stack.Screen name="select_characters" options={{ title: "Characters" }} />
        </Stack>
      </GameStateProvider>
    </SafeAreaView>
  );
}

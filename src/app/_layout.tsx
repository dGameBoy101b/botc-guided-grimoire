import { Slot } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RootLayout() {
  return (
    <SafeAreaView style={{height:"100%", backgroundColor:"#E9E5D6"}}>
      <Slot />
    </SafeAreaView>
  );
}

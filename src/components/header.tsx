import { Image, useImage } from "expo-image";
import { Button, Text, View } from "react-native";

export default function Header({ title, onOpenMenu }: { title: string, onOpenMenu: () => void }) {
	const imageHeight = 40;
	const image = useImage(require("./ccc-parchment.png"), { maxHeight: imageHeight });
	console.debug("Loading ccc image: %o", image);

	return <View style={{ width: "100%", padding: 10, height: 60, backgroundColor: "#21102F" }}>
		<View style={{ height: 40, width: 60, position: "absolute", left: 10, flexDirection: "row", alignItems:"center" }}>
			<Button onPress={onOpenMenu} title="Menu" />
		</View>
		<Text style={{ width: "100%", height: "100%", color: "white", textAlign: "center", fontSize: 24 }}>{title}</Text>
		<Image source={image} alt="Community Created Content" contentFit="contain" contentPosition="right center" style={{ height: imageHeight, width: 110, position: "absolute", right: 10 }} />
	</View>
}
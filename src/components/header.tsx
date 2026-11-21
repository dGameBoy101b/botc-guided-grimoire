import { Image, useImage } from "expo-image";
import { useState } from "react";
import { Button, Modal, Text, View } from "react-native";

export default function Header({ options }: { options: { title?: string } }) {
	const cccImage = useImage(require("./ccc-parchment.png"));
	const [menuOpen, setMenuOpen] = useState(false);
	const [newGameOpen, setNewGameOpen] = useState(false);

	const grimPurple = "#21102F";

	return (
		<View style={{ backgroundColor: grimPurple, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 12, height: 60 }}>

			<View>
				<Button title="Menu" onPress={() => setMenuOpen(o => !o)} />
				{menuOpen && (
					<View style={{ position: "absolute", top: 40, left: 0, backgroundColor: grimPurple, zIndex: 999, minWidth: 120 }}>
						<Button title="New Game" onPress={() => { setNewGameOpen(true); setMenuOpen(false); }} />
						<Button title="View Grim" disabled />
						<Button title="Change Travellers" disabled />
						<Button title="Change NPCs" disabled />
					</View>
				)}
				<Modal visible={newGameOpen} transparent>
					<View style={{ width:"100%", height:"100%", justifyContent:"space-around", alignItems:"center"}}>
						<View style={{flexDirection: "column", backgroundColor: grimPurple, gap:20, padding:20}}>
							<Text style={{ width:"100%", textAlign: "center", fontWeight: "bold", fontSize:18, color: "white" }}>Start New Game?</Text>
							<Text style={{ width:"100%", textAlign: "center", color: "white" }}>This will wipe all progress.</Text>
							<View style={{ width:"100%", flexDirection: "row", justifyContent: "space-evenly", gap:100 }}>
								<Button title="Confirm" onPress={() => { console.info("New game confirmed"); setNewGameOpen(false); }} />
								<Button title="Cancel" onPress={() => setNewGameOpen(false)} />
							</View>
						</View>
					</View>
				</Modal>
			</View>
			<Text style={{ color: "white", flexGrow: 1, textAlign: "center", fontSize: 24 }}>{options?.title}</Text>
			<Image source={cccImage} contentFit="contain" style={{ height: 50, width: 120 }} />
		</View>
	);
}
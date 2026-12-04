import { Image, useImage } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Button, Text, View } from "react-native";
import { grimPurple } from "./colors";
import ConfirmModal from "./confirm_modal";
import { useGameStateDispatch } from "./game_state_provider";

export default function Header({ options }: { options: { title?: string } }) {
	const cccImage = useImage("https://release.botc.app/resources/community/ccc-parchment.png");
	const [menuOpen, setMenuOpen] = useState(false);
	const [newGameOpen, setNewGameOpen] = useState(false);
	const router = useRouter();
	const dispatch = useGameStateDispatch();

	function newGame() {
		dispatch({ type: "new_game" });
		router.replace("/player_names");
	}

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
				<ConfirmModal title="Start New Game?" message="This will wipe all progress." isOpen={newGameOpen} setOpen={setNewGameOpen} onConfirm={newGame} />
			</View>
			<Text style={{ color: "white", flexGrow: 1, textAlign: "center", fontSize: 24 }}>{options?.title}</Text>
			<Image source={cccImage} contentFit="contain" style={{ height: 50, width: 120 }} />
		</View>
	);
}
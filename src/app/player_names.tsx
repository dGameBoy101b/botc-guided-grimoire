import { useGameState, useGameStateDispatch } from '@/components/game_state_provider';
import { Player } from '@/reducers/players';
import { useRouter } from 'expo-router';
import { Button, FlatList, Text, TextInput, View } from 'react-native';

export default function PlayerNames() {
	const router = useRouter();
	const players = useGameState().players;
	const dispatch = useGameStateDispatch();
	const canConfirm = players.every(value => value.name.trim());

	function renderPlayerName({ item, index }: { item: Player, index: number }) {
		return (
			<View style={{ flexDirection: "row", padding: 8, gap: 8 }}>
				<Text style={{ textAlignVertical: "center", paddingVertical: 8, fontSize: 18, fontWeight: "bold" }}>{index + 1}.</Text>
				<TextInput style={{ flexGrow: 1, fontSize: 18, backgroundColor: "white" }} inputMode="text" value={item.name} onChangeText={(text) => dispatch({ type: "rename_player", id: item.id, name: text })} />
				<Button onPress={() => dispatch({ type: "remove_player", id: item.id })} title='  X  ' color="red" disabled={players.length <= 5} />
			</View>
		);
	}

	return (<>
		<View style={{ height: "100%", flexDirection: "column", justifyContent: "space-between" }}>
			<FlatList style={{ flexGrow: 1 }} renderItem={renderPlayerName} data={players} />
			<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
				<Button onPress={() => dispatch({ type: "add_player" })} title="Add Player" disabled={players.length == 15} />
				<Button onPress={() => { dispatch({ type: "submit_names" }); router.replace("./load_script"); }} title="Confirm" disabled={!canConfirm} />
			</View>
		</View>
	</>);
}
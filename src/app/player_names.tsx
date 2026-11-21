import { useRouter } from 'expo-router';
import { Button, FlatList, Text, TextInput, View } from 'react-native';
import { Player, usePlayersReducer } from '../components/players';

export default function PlayerNames() {
	const router = useRouter();
	const [players, dispatch] = usePlayersReducer();
	const canConfirm = players.every(value => value.name.trim());

	function renderPlayerName({ item, index }: { item: Player, index: number }) {
		return (
			<View style={{ flexDirection: "row" }}>
				<Text style={{ textAlignVertical: "center" }}>{index + 1}.</Text>
				<TextInput style={{ flexGrow: 1 }} inputMode="text" value={item.name} onChangeText={(text) => dispatch({ type: "rename", id: item.id, name: text })} />
				<Button onPress={() => dispatch({ type: "remove", id: item.id })} title='🗑' color="red" disabled={players.length <= 5} />
			</View>
		);
	}

	return (<>
		<View style={{ height: "100%", flexDirection: "column", justifyContent: "space-between" }}>
			<FlatList style={{ flexGrow: 1 }} renderItem={renderPlayerName} data={players} />
			<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
				<Button onPress={() => dispatch({ type: "add" })} title="Add Player" />
				<Button onPress={() => { dispatch({ type: "submit_names" }); router.replace("./load_script"); }} title="Confirm" disabled={!canConfirm} />
			</View>
		</View>
	</>);
}
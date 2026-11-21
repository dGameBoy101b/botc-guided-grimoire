import { useRouter } from 'expo-router';
import { Button, FlatList, Text, TextInput, View } from 'react-native';
import Header from '../components/header';
import { Player, usePlayersReducer } from '../components/players';

export default function PlayerNames({ onOpenMenu }: { onOpenMenu: () => void }) {

	const [players, dispatch] = usePlayersReducer();

	function renderPlayerName({ item, index }: { item: Player, index: number }) {
		return (
			<View style={{ flexDirection: "row" }}>
				<Text style={{ textAlignVertical: "center" }}>{index + 1}.</Text>
				<TextInput style={{ flexGrow: 1 }} inputMode="text" value={item.name} onChangeText={(text) => dispatch({ type: "rename", id: item.id, name: text })} />
				<Button onPress={() => dispatch({ type: "remove", id: item.id })} title='🗑' color="red" disabled={players.length <= 5} />
			</View>
		);
	}

	function submit() {
		const router = useRouter();
		router.navigate("./script");
	}

	return (
		<View style={{ height: "100%", flexDirection: "column", justifyContent: "space-between" }}>
			<Header title="Players" onOpenMenu={onOpenMenu} />
			<FlatList style={{ flexGrow: 1 }} renderItem={renderPlayerName} data={players} />
			<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
				<Button onPress={() => dispatch({ type: "add" })} title="Add Player" />
				<Button onPress={submit} title="Confirm" />
			</View>
		</View>
	);
}
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Button, FlatList, Text, TextInput, View } from 'react-native';
import { v7 as uuid } from 'uuid';
import Header from '../components/header';

export default function PlayerNames({ onOpenMenu }: { onOpenMenu: () => void }) {

	class Player {
		readonly id: string = uuid();
		name: string = "";
	}
	const [players, setPlayers] = useState([new Player(), new Player(), new Player(), new Player(), new Player()]);
	console.debug("Rendered player names: %o", players);

	function renderPlayerName({ item, index }: { item: Player, index: number }) {
		function setPlayerName(index: number) {
			return function (value: string) {
				console.debug("Set player name %d: %s", index, value);
				const new_players = [...players];
				new_players[index].name = value;
				setPlayers(new_players);
			};
		}
		function deletePlayer(index: number) {
			return function () {
				if (players.length <= 5) {
					alert("Cannot delete: Must have at least 5 players");
					return;
				}
				console.debug("Deleted player name %d: %o", index, players[index]);
				setPlayers([...players.slice(0, index), ...players.slice(index + 1)]);
			};
		}
		console.debug("Rendering player %d: %o", index, item);
		return (
			<View style={{ flexDirection: "row" }}>
				<Text style={{ textAlignVertical: "center" }}>{index + 1}.</Text>
				<TextInput style={{ flexGrow: 1 }} inputMode="text" value={item.name} onChangeText={setPlayerName(index)} />
				<Button onPress={deletePlayer(index)} title='🗑' color="red" />
			</View>
		);
	}

	function addPlayer() {
		setPlayers(players.concat([new Player()]));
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
				<Button onPress={addPlayer} title="Add Player" />
				<Button onPress={submit} title="Confirm" />
			</View>
		</View>
	);
}
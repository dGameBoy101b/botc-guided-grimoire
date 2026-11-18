import { useRouter } from 'expo-router';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PlayerNames() {

	let [playerNames, setPlayerNames] = useState(["", "", "", "", ""]);

	function setPlayerName(event) {
		const index = event.target.dataset.index;
		const name = event.target.value;
		setPlayerNames(playerNames.with(index, name));
	}
	function deletePlayerName(event) {
		if (playerNames.length <= 5) {
			alert("Cannot delete: Must have at least 5 players");
			return;
		}
		const index = event.target.dataset.index;
		setPlayerNames([...playerNames.slice(0, index), ...playerNames.slice(index + 1)]);
	}
	const playerNameFields = playerNames.map((playerName: string, index: number) => <>
		<li>
			<input type="text" required data-index={index} value={playerName} onChange={setPlayerName}></input>
			<button onClick={deletePlayerName} data-index={index}>Delete</button>
		</li>
	</>);

	function addPlayerName(event) {
		setPlayerNames(playerNames.concat([""]));
	}
	function submit(event){
		event.preventDefault();
		const router = useRouter();
		router.navigate("./script");
	}

	return <>
		<SafeAreaView>
			<form id="player_names" onSubmitCapture={submit}>
				<button onClick={addPlayerName}>Add Player</button>
				<ol id="player_name_list">
					{playerNameFields}
				</ol>
				<input type="submit" value="Confirm" />
			</form>
		</SafeAreaView>
	</>;
}
import { useGameState } from "@/components/game_state_provider";
import SelectableImage from "@/components/selectable_image";
import { countBag, isBagValid, SetupPlayerTeam, targetBag, useBag } from "@/reducers/character_bag";
import { Character, Team } from "@/reducers/script";
import { useState } from "react";
import { Button, FlatList, Text, View } from "react-native";

export default function SelectCharacters() {
	const game_state = useGameState();
	const [bag, dispatchBag] = useBag(game_state.script, game_state.players.length);
	const [team, setTeam] = useState<SetupPlayerTeam>(Team.Townsfolk);

	const selectable_characters: Character[] = game_state.script.characters.filter((value) => value.id != "_meta" && (value as Character).team == team).map(value => value as Character);
	console.debug("Selectable characters: %o", selectable_characters);
	function renderList({ item }: { item: Character }) {
		const selected = bag.characters[item.id] > 0;
		return (<SelectableImage label={item.id}
			uri={typeof item.image === "string" ? item.image : item.image[0]}
			width={140} height={140}
			selected={selected}
			onPress={() => dispatchBag({ type: selected ? "remove" : "add", characterId: item.id })} />);
	}

	function submit() {
		console.info("Bag submitted");//todo
	}

	function renderTabButton(value?: SetupPlayerTeam) {
		return (
			<View>
				{value ? <Button title={value} onPress={() => { setTeam(value); console.debug("Opened tab: %s", value) }} disabled={team == value} />
					: <Text style={{ fontWeight: "bold", textAlign: "center", padding: 8 }}>TOTAL</Text>}
				<Text style={{ fontSize: 18, textAlign: "center", color: isBagValid(bag, value) ? "black" : "red" }}>{countBag(bag, value)}/{targetBag(bag, value)}</Text>
			</View>);
	}

	return (<View style={{ width: "100%", height: "100%", flexDirection: "column", justifyContent: "space-between" }}>
		<View style={{ flexDirection: "row", justifyContent: "center" }}>
			{renderTabButton(Team.Townsfolk)}
			{renderTabButton(Team.Outsider)}
			{renderTabButton(Team.Minion)}
			{renderTabButton(Team.Demon)}
			{renderTabButton()}
		</View>
		<FlatList style={{ width: "100%", flex: 1 }} renderItem={renderList} data={selectable_characters} extraData={{ team, bag }} numColumns={2} columnWrapperStyle={{ justifyContent: "center" }} />
		<View style={{ width: "100%", flexDirection: "row", justifyContent: "flex-end" }}>
			<Button title="Confirm" onPress={submit} disabled={!isBagValid(bag)} />
		</View>
	</View>);
}
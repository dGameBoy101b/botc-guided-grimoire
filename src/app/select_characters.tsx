import { useGameState } from "@/components/game_state_provider";
import SelectableImage from "@/components/selectable_image";
import { countBag, filterTeam, isBagValid, SetupPlayerTeam, useBag } from "@/reducers/character_bag";
import { Character, Team } from "@/reducers/script";
import { useState } from "react";
import { Button, FlatList, Text, View } from "react-native";
import { v7 as uuid } from "uuid";

export default function SelectCharacters() {
	const game_state = useGameState();
	const [bag, dispatchBag] = useBag(game_state.script, game_state.players.length);
	const [team, setTeam] = useState<SetupPlayerTeam>(Team.Townsfolk);

	const selectable_characters: Character[] = filterTeam(game_state.script, team);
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
		const count = countBag(bag, value);
		const targets = bag.targets.map(target => target[value || "total"]);
		console.debug("Rendering targets: %d/%o", count, targets);
		return (
			<View style={{ flexDirection: "column" }}>
				{value ? <Button title={value} onPress={() => { setTeam(value); console.debug("Opened tab: %s", value) }} disabled={team == value} />
					: <Text style={{ fontWeight: "bold", textAlign: "center", padding: 8 }}>TOTAL</Text>}
				<View style={{ flexDirection: "row", justifyContent: "center" }}>
					<View style={{ flexDirection: "column", justifyContent: "center" }}>
						<Text style={{ fontSize: 18, textAlign: "right", color: isBagValid(bag, undefined, value) ? "black" : "red" }}>{count} / </Text>
					</View>
					<View style={{ flexDirection: "column" }}>
						{targets.map(target => <Text key={uuid()} style={{ fontSize: 18, textAlign: "left", color: target.doesPass(count) ? "black" : "red" }}>{target.toString()}</Text>)}
					</View>
				</View>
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
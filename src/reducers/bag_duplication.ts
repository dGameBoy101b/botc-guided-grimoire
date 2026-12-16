import { Bag } from "./character_bag";
import { officialDuplications } from "./official_data";
import { Character, isMetaCharacter, MetaCharacter, Team } from "./script";
import { findSpecial, SpecialSelection } from "./special_feature";

function findCharacter(script: Array<MetaCharacter | Character>, id: string): Character | undefined {
	if (id == "_meta") { throw Error("The meta character is not a valid character id"); }
	return script.find(value => !isMetaCharacter(value) && value.id == id) as Character | undefined;
}
function filterTeams(script: Array<MetaCharacter | Character>, teams: Set<Team>): Array<Character> {
	return script.filter(value => !isMetaCharacter(value) && teams.has(value.team)) as Character[];
}

export function calcMaximums(bag: Bag): { [id: string]: number } {
	let dupGood: boolean = false;
	let dupEvil: boolean = false;
	let maxCounts: { [id: string]: number } = {};
	function hasSpecialSelection(id: string, name: SpecialSelection["name"]): boolean {
		const character = findCharacter(bag.script.characters, id);
		return character !== undefined && findSpecial(character, "selection", name) !== undefined;
	}
	for (const char in bag.characters) {
		const isInPlaySetup = bag.characters[char] > 0 && (findCharacter(bag.script.characters, char)?.setup || false);
		dupEvil ||= isInPlaySetup && hasSpecialSelection(char, "evil-duplicate");
		dupGood ||= isInPlaySetup && hasSpecialSelection(char, "good-duplicate");
		console.debug("%s can%s have duplicates: %d", char, hasSpecialSelection(char, "bag-duplicate") ? "" : "not", officialDuplications[char] || 1)
		maxCounts[char] = isInPlaySetup && hasSpecialSelection(char, "bag-duplicate")
			? officialDuplications[char] : 1; //todo: add custom character support

	}
	console.debug("Initial calculated maximums: %o", maxCounts);
	if (dupEvil) {
		for (const char of filterTeams(bag.script.characters, new Set([Team.Minion, Team.Demon]))) {
			maxCounts[char.id] = Infinity;
		}
		console.debug("Duplicate evils allowed by %o: %o",
			bag.script.characters.find(char => bag.characters[char.id] > 0 && hasSpecialSelection(char.id, "evil-duplicate")),
			maxCounts);
	}
	if (dupGood) {
		for (const char of filterTeams(bag.script.characters, new Set([Team.Townsfolk, Team.Outsider]))) {
			maxCounts[char.id] = Infinity;
		}
		console.debug("Duplicate goods allowed by %o: %o",
			bag.script.characters.find(char => bag.characters[char.id] > 0 && hasSpecialSelection(char.id, "good-duplicate")),
			maxCounts);
	}
	console.info("Calculated maximums: %o", maxCounts);
	return maxCounts;
}

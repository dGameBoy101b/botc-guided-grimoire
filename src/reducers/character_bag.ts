import { useReducer } from "react";
import { Character, Script, Team } from "./script";

export type SetupPlayerTeam = Team.Townsfolk | Team.Outsider | Team.Minion | Team.Demon;
const npcTeams = [Team.Fabled, Team.Loric];

export class Bag {
	script: Script;
	playerCount: number;
	characters: { [id: string]: number } = {};

	constructor(script: Script, playerCount: number) {
		this.script = script;
		this.playerCount = playerCount;
		for (let character of script.characters) {
			if (character.id == "_meta") {
				continue;
			}
			character = character as Character;
			this.characters[character.id] = npcTeams.includes(character.team) ? 1 : 0;
		}
	}
}

export function countBag(bag: Bag, team?: SetupPlayerTeam): number {
	const matching_characters = bag.script.characters.filter(character => { return character.id != "_meta" && (!team || (character as Character).team == team) });
	return matching_characters.reduce((total, character) => total + bag.characters[character.id], 0);
}

export function targetBag(bag: Bag, team?: SetupPlayerTeam): number {
	function baseBagTarget(bag: Bag, team?: SetupPlayerTeam): number {
		if (!team) {
			return bag.playerCount;
		}
		switch (team) {
			case Team.Demon:
				return 1;
			case Team.Minion:
				return Math.min(3, bag.playerCount > 6 ? Math.floor((bag.playerCount - 4) / 3) : 1);
			case Team.Outsider:
				return bag.playerCount > 6 ? (bag.playerCount - 7) % 3 : bag.playerCount - 5;
			case Team.Townsfolk:
				return Math.min(9, Math.floor((bag.playerCount - 4) / 3) * 2 + 3);
		}
	}
	//todo: adjust for selected characters (eg. Drunk:t+1, Baron:t-2&o+2)
	return baseBagTarget(bag, team);
}

export function isBagValid(bag: Bag, team?: SetupPlayerTeam): boolean {
	if (team) {
		return countBag(bag, team) == targetBag(bag, team);
	}
	return countBag(bag) == targetBag(bag)
		&& isBagValid(bag, Team.Townsfolk)
		&& isBagValid(bag, Team.Outsider)
		&& isBagValid(bag, Team.Minion)
		&& isBagValid(bag, Team.Demon);
}

export type BagAction =
	{ type: "add", characterId: string }
	| { type: "remove", characterId: string };

export function bagReducer(bag: Bag, action: BagAction): Bag {
	console.debug("Updated bag: %o", bag);
	switch (action.type) {
		case "add":
			{
				const count = bag.characters[action.characterId] + 1;
				console.debug("Added character to bag: %s %d", action.characterId, count);
				return {
					...bag,
					characters: {
						...bag.characters,
						[action.characterId]: count,
					}
				};
			}
		case "remove":
			{
				const count = Math.max(bag.characters[action.characterId] - 1, 0);
				console.debug("Removed character from bag: %s %d", action.characterId, count);
				return {
					...bag,
					characters: {
						...bag.characters,
						[action.characterId]: count
					}
				};
			}
	}
}

export function useBag(script: Script, playerCount: number) {
	return useReducer(bagReducer, new Bag(script, playerCount));
}
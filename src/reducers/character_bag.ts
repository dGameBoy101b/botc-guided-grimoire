import { useReducer } from "react";
import { BagTarget, calcTargets } from "./bag_composition";
import { Character, Script, Team } from "./script";

export type SetupPlayerTeam = Team.Townsfolk | Team.Outsider | Team.Minion | Team.Demon;
export const setupPlayerTeams = new Set([Team.Townsfolk, Team.Outsider, Team.Minion, Team.Demon]);
const npcTeams = [Team.Fabled, Team.Loric];

export class Bag {
	script: Script;
	playerCount: number;
	characters: { [id: string]: number } = {};
	targets: BagTarget[];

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
		console.debug("Calculating initial targets");
		this.targets = calcTargets(this);
	}
}

export function filterTeam(script: Script, team: Team | Iterable<Team>): Character[] {
	const teams = new Set(typeof team == "string" ? [team] : team);
	return script.characters.filter(character => { return character.id != "_meta" && teams.has((character as Character).team) }) as Character[];
}

export function countBag(bag: Bag, team?: SetupPlayerTeam): number {
	const matching_characters = filterTeam(bag.script, team || setupPlayerTeams);
	return matching_characters.reduce((total, character) => total + bag.characters[character.id], 0);
}

export function isBagValid(bag: Bag, target?: BagTarget, team?: SetupPlayerTeam): boolean {
	if (target) {
		if (team) {
			return target[team].doesPass(countBag(bag, team));
		}
		return target.doesPass({
			townsfolk: countBag(bag, Team.Townsfolk),
			outsider: countBag(bag, Team.Outsider),
			minion: countBag(bag, Team.Minion),
			demon: countBag(bag, Team.Demon)
		});
	}
	return bag.targets.some(target => isBagValid(bag, target, team));
}

export type BagAction = { type: "add", characterId: string }
	| { type: "remove", characterId: string };

export function bagReducer(bag: Bag, action: BagAction): Bag {
	switch (action.type) {
		case "add":
			{
				const count = bag.characters[action.characterId] + 1;
				console.debug("Added %s to bag: %d", action.characterId, count);
				let result = {
					...bag,
					characters: {
						...bag.characters,
						[action.characterId]: count,
					}
				};
				result.targets = calcTargets(result);
				return result;
			}
		case "remove":
			{
				const count = Math.max(bag.characters[action.characterId] - 1, 0);
				console.debug("Removed %s from bag: %d", action.characterId, count);
				let result = {
					...bag,
					characters: {
						...bag.characters,
						[action.characterId]: count
					}
				};
				result.targets = calcTargets(result);
				return result;
			}
	}
}

export function useBag(script: Script, playerCount: number) {
	return useReducer(bagReducer, new Bag(script, playerCount));
}
import { Character } from "./script";

export enum SpecialTime {
	Pregame = "pregame",
	Day = "day",
	Night = "night",
	FirstNight = "firstNight",
	FirstDay = "firstDay",
	OtherNight = "otherNight",
	OtherDay = "otherDay",
}

export enum SpecialGlobal {
	Townsfolk = "townsfolk",
	Outsider = "outsider",
	Minion = "minion",
	Demon = "demon",
	Traveller = "traveller",
	Dead = "dead",
}

export interface SpecialSelection {
	type: "selection",
	name: "bag-disabled" | "bag-duplicate" | "evil-duplicate" | "good-duplicate"

}

export interface SpecialAbility {
	type: "ability",
	name: "pointing" | "ghost-votes" | "distribute-roles"
	time?: SpecialTime,
	global?: SpecialGlobal,
}

export interface SpecialPlayer { type: "player", name: "open-eyes", time?: SpecialTime }

export type SpecialSignal = { type: "signal", name: "grimoire", time?: SpecialTime }
	| { type: "signal", name: "card" | "player", time?: SpecialTime, value: string, }

export type SpecialVote = { type: "vote", name: "hidden" }
	| { type: "vote", name: "multiplier", value: number, }

export interface SpecialReveal { type: "reveal", name: "replace-character" }

export interface SpecialReminder { type: "reminder", name: "public" }

export type SpecialFeature = SpecialSelection | SpecialAbility | SpecialPlayer
	| SpecialSignal | SpecialVote | SpecialReveal | SpecialReminder;

type Special<Type extends SpecialFeature["type"]> = Extract<SpecialFeature, { type: Type }>;
export function findSpecial<Type extends SpecialFeature["type"]>(character: Character, type: Type, name: Special<Type>["name"]): Special<Type> | undefined {
	return character?.special?.find(special => special.type == type && special.name == name) as Special<Type> | undefined;
}

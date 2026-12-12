
export enum Team {
	Townsfolk = "townsfolk",
	Outsider = "outsider",
	Minion = "minion",
	Demon = "demon",
	Traveller = "traveller",
	Fabled = "fabled",
	Loric = "loric",
}

export enum Edition {
	TroubleBrewing = "tb",
	BadMoonRising = "bmr",
	SectsAndViolets = "snv",
	Custom = "custom"
}

export type OfficialEdition = Exclude<Edition, Edition.Custom>;

export interface Jinx {
	id: string;
	reason: string;
}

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
	name: "bag-disabled" | "bag-duplicate" | "evil-duplicate" | "good-duplicate",
}

export interface SpecialAbility {
	type: "ability",
	name: "pointing" | "ghost-votes" | "distribute-roles",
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
	| SpecialSignal | SpecialVote | SpecialReveal | SpecialReminder

export interface Character {
	id: string;
	name: string;
	edition: string;
	team: Team;
	ability: string;
	flavor: string;
	image: string | string[];
	firstNight: number;
	firstNightReminder?: string;
	otherNight: number;
	otherNightReminder?: string;
	reminders?: string[];
	remindersGlobal?: string[];
	setup: boolean;
	jinxes?: Jinx[];
	special?: SpecialFeature[];
}

export interface MetaCharacter {
	id: "_meta";
	name: string;
	author?: string;
	logo?: string;
	hideTitle: boolean;
	background?: string;
	almanac?: string;
	bootlegger?: string[];
	firstNight: string[];
	otherNight: string[];
}

export interface NightOrder {
	firstNight: string[];
	otherNight: string[];
}

export interface OfficialData {
	characters: Character[];
	nightOrder: NightOrder;
}

export interface Script {
	error?: Error;
	official?: OfficialData
	characters: Array<MetaCharacter | Character>;
}

export const initialScript: Script = {
	characters: [],
};

export type ScriptAction = { type: "new_game" }
	| { type: "clear_error" }
	| { type: "load_official", data: OfficialData }
	| { type: "load_script", edition: OfficialEdition }
	| { type: "load_script", edition: Edition.Custom, filename: string, content: string };

export function scriptReducer(script: Script, action: ScriptAction): Script {
	switch (action.type) {
		case "new_game":
			const result = { characters: [], official: script.official };
			console.debug("Clearing script: %o", result);
			return result;
		case "clear_error":
			return { ...script, error: undefined };
		case "load_official":
			console.log("Loaded official data: %o", action.data);
			return {
				...script,
				official: action.data
			}
		case "load_script":
			switch (action.edition) {
				case Edition.TroubleBrewing:
				case Edition.BadMoonRising:
				case Edition.SectsAndViolets:
					return loadOfficialScript(action.edition, script);
				case Edition.Custom:
					return loadCustomScript(action.filename, action.content, script);
			}
	}
}

function loadOfficialScript(edition: OfficialEdition, script: Script): Script {
	if (!script.official) {
		throw new Error("Official characters not loaded yet");
	}
	console.debug("Loading official script: %s", edition);

	let result: Script = {
		...script,
		characters: script.official.characters.filter(value => value.edition == edition)
	};

	function createMetaCharacter(official: OfficialData): MetaCharacter {
		function filterNightOrder(night_order: string[]) {
			return night_order.filter(order => result.characters.some(character => character.id == order));
		}

		const common = {
			author: "Steven Medway",
			bootlegger: [],
			firstNight: filterNightOrder(official.nightOrder.firstNight),
			otherNight: filterNightOrder(official.nightOrder.otherNight),
			hideTitle: false,
		};

		switch (edition) {
			case Edition.TroubleBrewing:
				return {
					...common,
					id: "_meta",
					name: "Trouble Brewing",
					almanac: "https://wiki.bloodontheclocktower.com/Trouble_Brewing",
					logo: "https://release.botc.app/resources/editions/tb/logo.webp",
				}
			case Edition.BadMoonRising:
				return {
					...common,
					id: "_meta",
					name: "Bad Moon Rising",
					almanac: "https://wiki.bloodontheclocktower.com/Bad_Moon_Rising",
					logo: "https://release.botc.app/resources/editions/bmr/logo.webp",
				}
			case Edition.SectsAndViolets:
				return {
					...common,
					id: "_meta",
					name: "Sects & Violets",
					almanac: "https://wiki.bloodontheclocktower.com/Sects_%26_Violets",
					logo: "https://release.botc.app/resources/editions/snv/logo.webp",
				}
		}
	}
	result.characters.splice(0, 0, createMetaCharacter(script.official));

	console.log("Loaded official script %s: %o", edition, result);
	return result;
}

function loadCustomScript(filename: string, content: string, script: Script): Script {
	console.debug("Loading custom script from file: %o", filename);
	type UnresolvedScript = Array<MetaCharacter | Character | string>;
	const custom_script: UnresolvedScript = JSON.parse(content);

	let result: Script = {
		...script,
		characters: [],
	};
	for (const item of custom_script) {
		switch (typeof (item)) {
			case "object":
				{
					if (!("id" in item)) {
						return {
							...result,
							error: Error("Objects in a script must have an id"),
						};
					}
					if (item.id == "_meta") {
						result.characters.push(item as MetaCharacter);
						continue;
					}
					if (!("ability" in item)) {
						const official = script.official?.characters.find(value => value.id == item.id);
						if (official) {
							result.characters.push(official);
							continue;
						}
					}
					//todo: parse custom character
					result.characters.push(item.id == "_meta" ? item as MetaCharacter : item as Character);
					break;
				}
			case "string":
				{
					if (!script.official) {
						throw new Error("Official characters not loaded yet");
					}
					const character = script.official.characters.find(character => character.id == item);
					if (!character) {
						return {
							...result,
							error: new Error("Official character not found: " + item),
						}
					}
					result.characters.push(character);
					break;
				}
			default:
				return {
					...result,
					error: new Error("Invalid type imported in script: " + typeof (item))
				};
		}
	};

	console.debug("Loaded custom script: %o", result);
	return result;
}

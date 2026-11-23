import { useReducer } from "react";

export enum Team {
	Townsfolk = "townsfolk",
	Outsider = "outsider",
	Minion = "minion",
	Demon = "demon",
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

const initialScript: Script = {
	characters: [],
};

type ScriptAction = { type: "clear_error" }
	| { type: "load_official", data: OfficialData }
	| { type: "load_script", edition: OfficialEdition }
	| { type: "load_script", edition: Edition.Custom, file: string };

function scriptReducer(script: Script, action: ScriptAction): Script {
	switch (action.type) {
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
					return loadCustomScript(action.file, script);
			}
	}
}

export function useScriptReducer() {
	return useReducer(scriptReducer, initialScript);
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

	function filterNightOrder(night_order: string[]) {
		return night_order.filter(order => result.characters.some(character => character.id == order));
	}
	let meta: MetaCharacter = {
		id: "_meta",
		author: "Steven Medway",
		bootlegger: [],
		firstNight: filterNightOrder(script.official.nightOrder.firstNight),
		otherNight: filterNightOrder(script.official.nightOrder.otherNight),
		hideTitle: false,
	};
	switch (edition) {
		case Edition.TroubleBrewing:
			meta.name = "Trouble Brewing";
			meta.almanac = "https://wiki.bloodontheclocktower.com/Trouble_Brewing";
			meta.logo = "https://release.botc.app/resources/editions/tb/logo.webp";
			break;
		case Edition.BadMoonRising:
			meta.name = "Bad Moon Rising";
			meta.almanac = "https://wiki.bloodontheclocktower.com/Bad_Moon_Rising";
			meta.logo = "https://release.botc.app/resources/editions/bmr/logo.webp";
			break;
		case Edition.SectsAndViolets:
			meta.name = "Sects & Violets";
			meta.almanac = "https://wiki.bloodontheclocktower.com/Sects_%26_Violets";
			meta.logo = "https://release.botc.app/resources/editions/snv/logo.webp";
			break;
	}
	result.characters.splice(0, 0, meta);

	console.log("Loaded official script %s: %o", edition, result);
	return result;
}

function loadCustomScript(file: string, script: Script): Script {
	console.debug("Loading custom script from file: %s", file);
	type UnresolvedScript = Array<MetaCharacter | Character | string>;

	const custom_script: UnresolvedScript = [];

	let result: Script = {
		...script,
		characters: [],
		error: new Error("Custom script loading not implemented yet"),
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

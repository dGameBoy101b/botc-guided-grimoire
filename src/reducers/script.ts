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
					return resolveScript(loadOfficialScript(action.edition));
				case Edition.Custom:
					return resolveScript(loadCustomScript(action.file));
			}
	}
}

export function useScriptReducer() {
	return useReducer(scriptReducer, initialScript);
}

function loadOfficialScript(edition: OfficialEdition): UnresolvedScript {
	console.debug("Loading official script: %s", edition);
	let meta: MetaCharacter = { id: "_meta", author: "Steven Medway", bootlegger: [] };
	switch (edition) {
		case Edition.TroubleBrewing:
			meta.name = "Trouble Brewing";
			break;
		case Edition.BadMoonRising:
			meta.name = "Bad Moon Rising";
			break;
		case Edition.SectsAndViolets:
			meta.name = "Sects & Violets";
			break;
	}

	let script: UnresolvedScript = { error: new Error("Official script loading not implemented yet"), characters: [meta] };
	return script;
}

function loadCustomScript(file: string): UnresolvedScript {
	console.debug("Loading custom script: %s", file);
	return { error: new Error("Custom script loading not implemented yet"), characters: [] };
}

interface UnresolvedScript {
	error: Error | null,
	characters: Array<MetaCharacter | Character | string>;
}

function resolveScript(script: UnresolvedScript): Script {
	if (script.error) {
		return script as Script;
	}

	let result: Script = { error: null, characters: [] };

	for (const item of script.characters) {
		switch (typeof (item)) {
			case "object":
				{
					if (!("id" in item)) {
						result.error = Error("Objects in a script must have an id");
						return result;
					}
					result.characters.push(item.id == "_meta" ? item as MetaCharacter : item as Character);
					break;
				}
			case "string":
				{
					result.error = new Error("Official character resolution not implemented yet");
					return result;
				}
			default:
				result.error = new Error("Invalid type imported in script: " + typeof (item));
				return result;
		}
	};
	return result;
}
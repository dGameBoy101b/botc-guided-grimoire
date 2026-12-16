import { AssetKey, assetMap } from '@/generated/botcImageMap';
import { ImageSource } from 'expo-image';
import { CharacterMod } from "./bag_composition";
import { Character, Jinx, Team } from "./script";

export interface NightOrder {
	firstNight: string[];
	otherNight: string[];
}

export const officialNightOrder: NightOrder = require("@/data/botc/nightsheet.json");

function findNightIndex(characterId: string, night_order: string[]): number {
	return Math.max(night_order.indexOf(characterId), 0);
}

interface JinxData {
	id: string;
	jinx: Jinx[];
}

const jinxData: JinxData[] = require("@/data/botc/jinxes.json");
const characterData: Character[] = require("@/data/botc/roles.json");

export const officialCharacters = characterData.map((character: Character) => {
	return {
		...character,
		firstNight: findNightIndex(character.id, officialNightOrder.firstNight),
		otherNight: findNightIndex(character.id, officialNightOrder.otherNight),
		jinxes: jinxData.find(value => value.id == character.id)?.jinx || [],
		image: getOfficialCharacterImages(character.id, character.team)
	};
});

function getOfficialCharacterImages(characterId: string, team: Team): ImageSource[] {
	switch (team) {
		case Team.Townsfolk:
		case Team.Outsider:
			return [officialCharacterImage(characterId, "g"), officialCharacterImage(characterId, "e")];
		case Team.Minion:
		case Team.Demon:
			return [officialCharacterImage(characterId, "e"), officialCharacterImage(characterId, "g")];
		case Team.Traveller:
			return [officialCharacterImage(characterId), officialCharacterImage(characterId, "g"), officialCharacterImage(characterId, "e")];
		case Team.Fabled:
		case Team.Loric:
			return [officialCharacterImage(characterId)];
	}
}

export type ImageAlignment = "g" | "e";

export function officialCharacterImage(id: string, alignment?: ImageAlignment): ImageSource {
	const key = `${id}${alignment ? "_" + alignment : ""}` as AssetKey;
	return { uri: assetMap[key], width: 400, height: 400 };
}

export const officialModifications = {
	drunk: new CharacterMod("t+1&x+1"),
	baron: new CharacterMod("t-2&o+2"),
	lunatic: new CharacterMod("|d+1&x+1"),
	godfather: new CharacterMod("t+1&o-1|t-1&o+1"),
	fanggu: new CharacterMod("t-1&o+1"),
	vigormortis: new CharacterMod("t+1&o-1"),
	balloonist: new CharacterMod("|t-1&o+1"),
	hermit: new CharacterMod("*|t+1&o-1"),
	xaan: new CharacterMod("t?&o?"),
	marionette: new CharacterMod("t+1&x+1"),
	summoner: new CharacterMod("d=0&t+1"),
	lilmonsta: new CharacterMod("m+1&x+1"),
	kazali: new CharacterMod("m=0&t?&o?"),
	sentinel: new CharacterMod("|t+1&o-1|t-1&o+1"),
	lordoftyphon: new CharacterMod("t?&o?&m+1"),
	legion: new CharacterMod("t?&o?&m=0&d?"),
	atheist: new CharacterMod("t?&o?&m=0&d=0"),
};

export const officialDuplications: { [id: string]: number } = {
	villageidiot: 3,
	legion: Infinity,
};
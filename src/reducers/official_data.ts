import { fetch } from "expo/fetch";
import { Dispatch, useEffect } from 'react';
import { CharacterMod } from "./bag_composition";
import { Character, Jinx, OfficialEdition, Team } from "./script";

export interface NightOrder {
	firstNight: string[];
	otherNight: string[];
}

export interface OfficialData {
	characters: Character[];
	nightOrder: NightOrder;
}

export function useOfficialDataEffect(data: OfficialData | undefined, dispatch: Dispatch<OfficialData>) {
	let ignore = false;
	async function loadOfficialData() {
		if (ignore || data) {
			console.debug("Ignored official data fetch");
			return;
		}

		console.debug("Fetching official data...");
		function onError(name: string) {
			return (reason: any) => { throw Error(`Failed to fetch ${name}: ${reason}`) };
		}
		const character_fetch = fetch("https://release.botc.app/resources/data/roles.json").then(value => value.json(), onError("official characters"));
		const jinxes_fetch = fetch("https://release.botc.app/resources/data/jinxes.json").then(value => value.json(), onError("official jinxes"));
		const night_order_fetch = fetch("https://release.botc.app/resources/data/nightsheet.json").then(value => value.json(), onError("official night order"));
		const all_promise = Promise.all([character_fetch, night_order_fetch, jinxes_fetch]);
		type DataPack = [Character[], NightOrder, { id: string, jinxes: Jinx[] }[]];
		const [characters, night_order, jinxes]: DataPack = await all_promise;

		console.debug("Processing official data...");
		function findNightIndex(characterId: string, night_order: string[]) {
			return Math.max(night_order.indexOf(characterId), 0);
		}
		function getImages(characterId: string, team: Team, edition: ImageEdition) {
			switch (team) {
				case Team.Townsfolk:
				case Team.Outsider:
					return [officialImageUri(edition, characterId, "g"), officialImageUri(edition, characterId, "e")];
				case Team.Minion:
				case Team.Demon:
					return [officialImageUri(edition, characterId, "e"), officialImageUri(edition, characterId, "g")];
				case Team.Traveller:
					return [officialImageUri(edition, characterId), officialImageUri(edition, characterId, "g"), officialImageUri(edition, characterId, "e")];
				case Team.Fabled:
				case Team.Loric:
					return officialImageUri(edition, characterId);
			}
		}

		dispatch({
			nightOrder: night_order,
			characters: characters.map((character: Character) => {
				return {
					...character,
					firstNight: findNightIndex(character.id, night_order.firstNight),
					otherNight: findNightIndex(character.id, night_order.otherNight),
					jinxes: jinxes.find(value => value.id == character.id)?.jinxes || [],
					image: getImages(character.id, character.team, character.edition as ImageEdition)
				};
			})
		});
	}
	return useEffect(() => {
		loadOfficialData();
		return () => { ignore = true; };
	});
}

export type ImageEdition = OfficialEdition | "generic" | "carousel" | "fabled" | "loric";
export type ImageAlignment = "g" | "e";

export function officialImageUri(edition: ImageEdition, id: string, alignment?: ImageAlignment) {
	return `https://release.botc.app/resources/characters/${edition}/${id}${alignment ? "_" + alignment : ""}.webp`;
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
import { fetch } from "expo/fetch";
import { Dispatch, useEffect } from 'react';
import { Character, Jinx, NightOrder, OfficialData, OfficialEdition, Team } from "./script";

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
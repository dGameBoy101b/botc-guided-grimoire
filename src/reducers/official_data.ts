import { fetch } from "expo/fetch";
import { Dispatch, useEffect } from 'react';
import { Character, Jinx, NightOrder, OfficialData } from "./script";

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

		dispatch({
			nightOrder: night_order,
			characters: characters.map((character: Character) => {
				return {
					...character,
					firstNight: findNightIndex(character.id, night_order.firstNight),
					otherNight: findNightIndex(character.id, night_order.otherNight),
					jinxes: jinxes.find(value => value.id == character.id)?.jinxes || [],
				};
			})
		});
	}
	return useEffect(() => {
		loadOfficialData();
		return () => { ignore = true; };
	});
}

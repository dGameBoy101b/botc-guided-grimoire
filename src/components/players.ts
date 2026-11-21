import { useReducer } from 'react';
import { v7 as uuid } from 'uuid';

export interface Reminder {
	name: string;
	characterId: string;
	playerId: string;
}

export class Player {
	readonly id: string = uuid();
	name: string = "";
	characterId: string = "";
	thinkCharacterId: string = "";
	isEvil: boolean = false;
	isDead: boolean = false;
	reminders: Reminder[] = [];
}

export function usePlayersReducer() {
	return useReducer(playersReducer, initialPlayers);
}

const initialPlayers = [new Player(), new Player(), new Player(), new Player(), new Player()];

type PlayersAction = { type: "add" }
	| { type: "remove", id: string }
	| { type: "rename", id: string, name: string }
	| { type: "submit_names" };

function playersReducer(players: Player[], action: PlayersAction): Player[] {
	switch (action.type) {
		case "add":
			console.debug("Added player");
			return [...players, new Player()];

		case "remove":
			console.debug("Removed player: %s", action.id);
			return players.filter((value) => value.id != action.id);

		case "rename":
			console.debug("Renamed player %s: %s", action.id, action.name);
			return players.map((value) => value.id == action.id ? { ...value, name: action.name } : value);

		case "submit_names":
			console.debug("Sanitised player names");
			return players.map((value) => {return {...value, name: value.name.trim()}});

	}
}
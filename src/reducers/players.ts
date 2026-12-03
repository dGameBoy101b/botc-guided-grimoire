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

	constructor(oldPlayer?: Player) {
		if (oldPlayer) {
			this.name = oldPlayer.name;
		}
	}
}

export const initialPlayers = [new Player(), new Player(), new Player(), new Player(), new Player()];

export type PlayersAction = { type: "new_game" }
	| { type: "add_player" }
	| { type: "remove_player", id: string }
	| { type: "rename_player", id: string, name: string }
	| { type: "submit_names" };

export function playersReducer(players: Player[], action: PlayersAction): Player[] {
	switch (action.type) {
		case "new_game":
			return players.map(value => new Player(value));
		case "add_player":
			console.debug("Added player");
			return [...players, new Player()];

		case "remove_player":
			console.debug("Removed player: %s", action.id);
			return players.filter((value) => value.id != action.id);

		case "rename_player":
			console.debug("Renamed player %s: %s", action.id, action.name);
			return players.map((value) => value.id == action.id ? { ...value, name: action.name } : value);

		case "submit_names":
			console.debug("Sanitised player names");
			return players.map((value) => { return { ...value, name: value.name.trim() } });

	}
}
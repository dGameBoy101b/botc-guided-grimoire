import { initialPlayers, Player, PlayersAction, playersReducer } from "./players";
import { initialScript, Script, ScriptAction, scriptReducer } from "./script";

export class GameState {
	players: Player[] = initialPlayers;
	script: Script = initialScript;
}

export const initialGameState = new GameState();

export type GameAction = { type: "new_game" } | PlayersAction | ScriptAction;

export function gameStateReducer(game_state: GameState, action: GameAction): GameState {
	switch (action.type) {
		case "new_game":
			console.info("Started new game");
			return {
				players: playersReducer(game_state.players, action),
				script: scriptReducer(game_state.script, action),
			};
		case "add_player":
		case "remove_player":
		case "rename_player":
		case "submit_names":
			return {
				...game_state,
				players: playersReducer(game_state.players, action),
			};
		case "clear_error":
		case "load_official":
		case "load_script":
			return {
				...game_state,
				script: scriptReducer(game_state.script, action),
			};
	}
}

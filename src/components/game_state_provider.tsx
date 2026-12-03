import { GameAction, GameState, gameStateReducer } from "@/reducers/game_state";
import { ActionDispatch, createContext, ReactNode, useContext, useReducer } from "react";

export const GameStateContext = createContext<GameState>(new GameState());
export const DispatchContext = createContext<ActionDispatch<[action: GameAction]>>((value: GameAction) => value);

export function GameStateProvider({ children }: { children: ReactNode[] | ReactNode }) {
	const [game_state, dispatch] = useReducer(gameStateReducer, new GameState());;
	return (<GameStateContext value={game_state}>
		<DispatchContext value={dispatch}>
			{children}
		</DispatchContext>
	</GameStateContext>)
}

export function useGameState() {
	return useContext(GameStateContext);
}

export function useGameStateDispatch() {
	return useContext(DispatchContext);
}
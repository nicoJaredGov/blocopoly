import { PlayerId } from "@/app/game/player/Player";
import { GameStateDTO } from "../../GameState";
import {
    getOwnablePropertyConfig,
    decreasePlayerBalance,
    updatedPropertyAndPlayer
} from "../utils";
import { isValidPropertyPurchase } from "./purchaseValidation";
import { BoardPosition } from "@/app/game/constants";

export function unmortgageProperty(
    state: GameStateDTO,
    payload: { playerId: PlayerId; propertyPosition: BoardPosition }
): GameStateDTO {
    const { playerId, propertyPosition } = payload;
    const existing = state.ownedProperties[propertyPosition];
    const config = getOwnablePropertyConfig(state, propertyPosition);
    if (!config) return state;

    if (!isValidPropertyPurchase(state, playerId, propertyPosition, config.cost)) {
        return state;
    }

    const player = decreasePlayerBalance(state, playerId, config.cost);
    const updated = { ...existing, isMortgaged: false };

    return updatedPropertyAndPlayer(state, updated, player);
}

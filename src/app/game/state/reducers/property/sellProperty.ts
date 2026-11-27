import { GameStateDTO } from "../../GameState";
import {
    getOwnablePropertyConfig,
    addOrUpdatePlayer,
    increasePlayerBalance,
    removeOwnedProperty
} from "../utils";
import { isValidPropertySale } from "./saleValidation";
import { payRent } from "../payRent";
import { PlayerId } from "@/app/game/player/Player";
import { BoardPosition } from "@/app/game/constants";

export function sellProperty(
    state: GameStateDTO,
    payload: { playerId: PlayerId; propertyPosition: BoardPosition }
): GameStateDTO {
    const { playerId, propertyPosition } = payload;
    const existing = state.ownedProperties[propertyPosition];
    const config = getOwnablePropertyConfig(state, propertyPosition);
    if (!config) return state;

    if (!isValidPropertySale(state, existing, playerId, propertyPosition)) {
        return state;
    }

    const prevBalance = state.players[playerId]?.balance;
    const player = increasePlayerBalance(state, playerId, config.cost / 2);
    const updated = {
        ...state,
        players: addOrUpdatePlayer(state, player),
        ownedProperties: removeOwnedProperty(state, propertyPosition)
    };

    if (prevBalance < 0) {
        const property = state.ownedProperties[player.boardPosition];
        return payRent(updated, player, property, Math.abs(prevBalance));
    }

    return updated;
}

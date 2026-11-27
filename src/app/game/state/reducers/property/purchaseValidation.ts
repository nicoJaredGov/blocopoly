import { PlayerId } from "@/app/game/player/Player";
import { GameStateDTO } from "../../GameState";
import { getPlayerBalance } from "../utils";
import { BoardPosition } from "@/app/game/constants";

/**
 * Validates the purchase (or unmortgage) of a property.
 */
export function isValidPropertyPurchase(
    state: GameStateDTO,
    playerId: PlayerId,
    propertyPosition: BoardPosition,
    cost: number
): boolean {
    // Property must not be owned by anyone else
    const property = state.ownedProperties[propertyPosition];
    if (property && property.ownerId !== playerId) return false;

    // Player must be able to afford the property
    const balance = getPlayerBalance(state, playerId);
    if (balance < cost) return false;

    return true;
}

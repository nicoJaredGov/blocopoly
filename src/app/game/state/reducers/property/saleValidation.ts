import { OwnablePropertyDTO } from "@/app/game/property/OwnableProperty";
import { GameStateDTO } from "../../GameState";
import { getBlockPropertyPositions } from "../utils";
import { PlayerId } from "@/app/game/player/Player";
import { BoardPosition } from "@/app/game/constants";

/**
 * Validates the sale (or mortgage) of a property.
 */
export function isValidPropertySale(
    state: GameStateDTO,
    existing: OwnablePropertyDTO | undefined,
    playerId: PlayerId,
    propertyPosition: BoardPosition
): boolean {
    // Property must exist and be owned by this player
    if (!existing) return false;
    if (existing.ownerId !== playerId) return false;

    // No houses may exist on any property in the block
    const blockPositions = getBlockPropertyPositions(state, propertyPosition);
    const hasSomeHouses = blockPositions.some((pos) => state.ownedProperties[pos]?.numHouses > 0);
    if (hasSomeHouses) return false;

    return true;
}

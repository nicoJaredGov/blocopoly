import { GameStateDTO } from "../../GameState";
import { buyOwnableProperty, OwnablePropertyConfig } from "../../../property/OwnableProperty";
import {
    decreasePlayerBalance,
    getBlockPropertyPositions,
    getOwnablePropertyConfig,
    updatedPropertyAndPlayer
} from "../utils";
import { isValidPropertyPurchase } from "./purchaseValidation";
import { PlayerId } from "@/app/game/player/Player";
import { BoardPosition } from "@/app/game/constants";

export function buyProperty(
    state: GameStateDTO,
    payload: { playerId: PlayerId; propertyPosition: BoardPosition }
): GameStateDTO {
    const { playerId, propertyPosition } = payload;
    const config = getOwnablePropertyConfig(state, propertyPosition);
    if (!config) return state;

    if (!isValidPropertyPurchase(state, playerId, propertyPosition, config.cost)) {
        return state;
    }

    return buyPropertyForCost(state, playerId, config, config.cost);
}

/** Transfers property to player and reduces their balance by provided cost.
 *
 * Validation does not occur here and should be handled before this is called.
 */
export function buyPropertyForCost(
    state: GameStateDTO,
    playerId: PlayerId,
    propertyConfig: OwnablePropertyConfig,
    cost: number
): GameStateDTO {
    const player = decreasePlayerBalance(state, playerId, cost);
    const newProperty = {
        position: propertyConfig.position,
        numHouses: 0,
        isMortgaged: false,
        ownerId: -1,
        baseRent: propertyConfig.baseRent,
        rent: propertyConfig.baseRent,
        cost: propertyConfig.cost
    };

    const hasWholeBlock = hasWholeBlockCheck(state, propertyConfig.position, playerId);
    const updated = buyOwnableProperty(
        newProperty,
        playerId,
        propertyConfig.baseRent,
        hasWholeBlock
    );

    return updatedPropertyAndPlayer(state, updated, player);
}

function hasWholeBlockCheck(
    state: GameStateDTO,
    propertyPosition: BoardPosition,
    playerId: PlayerId
): boolean {
    const blockPositions = getBlockPropertyPositions(state, propertyPosition);
    return blockPositions.every(
        (pos) => pos === propertyPosition || state.ownedProperties[pos]?.ownerId === playerId
    );
}

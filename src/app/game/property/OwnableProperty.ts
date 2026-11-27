import { BoardPosition } from "../constants";
import { PlayerId } from "../player/Player";
import { PropertyTypeValue } from "./PropertyType";

/**
 * Static config for an ownable property — loaded once at session start from board config.
 */
export interface OwnablePropertyConfig {
    position: BoardPosition;
    row: number;
    col: number;
    name: string;
    type: PropertyTypeValue;
    blockId: number;
    baseRent: number;
    cost: number;
}

/**
 * Serialized ownable property state — only mutable fields sent over the wire.
 */
export interface OwnablePropertyDTO {
    position: BoardPosition;
    numHouses: number;
    isMortgaged: boolean;
    ownerId: PlayerId;
    baseRent: number;
    rent: number;
    cost: number;
}

/**
 * Client-side view model
 */
export interface OwnableProperty extends OwnablePropertyConfig {
    numHouses: number;
    isMortgaged: boolean;
    ownerId: PlayerId;
    baseRent: number;
    rent: number;
    cost: number;
}

export function isOwnableProperty(p: object): p is OwnableProperty {
    return typeof (p as OwnableProperty).blockId === "number";
}

export function buyOwnableProperty(
    property: OwnablePropertyDTO,
    playerId: PlayerId,
    baseRent: number,
    hasWholeBlock: boolean
): OwnablePropertyDTO {
    const rent = baseRent * (hasWholeBlock ? 2 : 1);
    return { ...property, ownerId: playerId, baseRent, rent };
}

export function buyHouseOnProperty(property: OwnablePropertyDTO): OwnablePropertyDTO {
    if (property.numHouses >= 5) return property;

    const numHouses = property.numHouses + 1;
    const rent = calculateRent(property.baseRent, numHouses);

    return { ...property, numHouses, rent };
}

export function sellHouseOnProperty(property: OwnablePropertyDTO): OwnablePropertyDTO {
    if (property.numHouses === 0) return property;

    const numHouses = property.numHouses - 1;
    const rent = calculateRent(property.baseRent, numHouses);

    return { ...property, numHouses, rent };
}

function calculateRent(baseRent: number, numHouses: number): number {
    return baseRent * (numHouses + 1);
}

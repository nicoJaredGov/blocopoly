import { BoardPosition } from "../constants";
import { PropertyTypeValue } from "./PropertyType";

/**
 * Static property config for non-ownable board cells (e.g. GO, Jail, Tax, Chance).
 */
export interface Property {
    row: number;
    col: number;
    position: BoardPosition;
    name: string;
    type: PropertyTypeValue;
}

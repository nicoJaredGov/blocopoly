import { PlayerId } from "../player/Player";

export interface Auction {
    propertyId: number;
    propertyCost: number;
    bids: Record<PlayerId, number>;
    /** Time in seconds till auction closes */
    timeRemaining: number;
}

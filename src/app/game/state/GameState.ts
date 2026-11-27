import { PlayerDTO, Player, PlayerId } from "../player/Player";
import { Stage } from "../Stage";
import { Trade } from "../trades/Trade";
import { OwnableProperty, OwnablePropertyDTO } from "../property/OwnableProperty";
import { Property } from "../property/Property";
import { Auction } from "../auction/Auction";
import { GameConfig } from "@/app/setup/GameConfig";
import { BoardPosition } from "../constants";

/**
 * Serialized game state — only mutable data sent over the wire.
 */
export interface GameStateDTO extends GameConfig {
    activePlayerId: number;
    players: Record<PlayerId, PlayerDTO>;
    ownedProperties: Record<BoardPosition, OwnablePropertyDTO>;
    trades: Trade[];
    stage: Stage;
    vacationPot: number;
    auction: Auction | null;
}

/**
 * Client-side view of the full game.
 */
export interface GameState extends Omit<GameStateDTO, "players"> {
    localPlayerId: number;
    players: Record<PlayerId, Player>;
    board: (Property | OwnableProperty)[];
}

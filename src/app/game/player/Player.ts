import { BoardPosition, JAIL_POSITION } from "../constants";
import { PlayerStage } from "./PlayerStage";

export type PlayerId = number;

/**
 * Serialized player state — only mutable fields sent over the wire.
 */
export interface PlayerDTO {
    id: PlayerId;
    balance: number;
    isInJail: boolean;
    isOnVacation: boolean;
    /** Number of Get-out-of-jail-free cards */
    numJailFreeCards: number;
    boardPosition: BoardPosition;
    /** Counts consecutive turns spent in jail; resets on release */
    jailTurnsElapsed: number;
    /** Number of consecutive times a double has been rolled */
    doublesRolled: number;
    stage: PlayerStage;
    isHost: boolean;
}

/**
 * Static display config for a player, provided at session start (lobby/game setup).
 */
export type PlayerConfig = Pick<Player, "id" | "name" | "piece" | "colour">;

/**
 * Client-side view model
 */
export interface Player extends PlayerDTO {
    name: string;
    piece: string;
    colour: string;
}

/**
 * Mutates the player state to be in jail.
 *
 * @returns updated player state
 */
export function mutatePlayerToJail(player: PlayerDTO): PlayerDTO {
    player.isInJail = true;
    player.doublesRolled = 0;
    player.boardPosition = JAIL_POSITION;
    return player;
}

/**
 * Clears jail state without changing boardPosition.
 * Caller is responsible for moving the player after release.
 */
export function mutateReleaseFromJail(player: PlayerDTO) {
    player.isInJail = false;
    player.jailTurnsElapsed = 0;
    player.doublesRolled = 0;
}

/**
 *  Mutates the player state to be on vacation and collect the vacation money.
 */
export function mutatePlayerOnVacation(player: PlayerDTO, vacationBalance: number) {
    player.isOnVacation = true;
    player.balance += vacationBalance;
}

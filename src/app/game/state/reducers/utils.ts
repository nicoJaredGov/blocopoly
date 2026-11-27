import { BoardPosition } from "../../constants";
import { PlayerDTO, PlayerId } from "../../player/Player";
import { OwnablePropertyConfig, OwnablePropertyDTO } from "../../property/OwnableProperty";
import { GameStateDTO } from "../GameState";
import { getBlockPositions, getOwnableConfig } from "@/app/setup/BoardConfig";
import { getBoardConfig } from "@/app/setup/boards/boardRegistry";

/**
 * Returns a clone of the current active player.
 */
export function getActivePlayer(state: GameStateDTO): PlayerDTO {
    const playerId = state.activePlayerId;
    return { ...state.players[playerId] };
}

/**
 * Returns a clone of a player by provided Id.
 */
export function getPlayerById(state: GameStateDTO, id: PlayerId): PlayerDTO {
    return { ...state.players[id] };
}

/**
 * Returns the next available player in sequential order who is not bankrupt or left game.
 *
 * Assumption 1: Player Ids are 0-indexed and contiguous.
 * Assumption 2: Players are never removed from list, only marked as bankrupt or left game.
 */
export function getNextAvailablePlayer(state: GameStateDTO): number {
    let nextId = state.activePlayerId;
    const totalPlayers = Object.keys(state.players).length;

    for (let i = 0; i < totalPlayers; i++) {
        nextId = (nextId + 1) % totalPlayers;
        if (!["BANKRUPT", "LEFT_GAME"].includes(state.players[nextId].stage)) {
            return nextId;
        }
    }

    console.error("Impossible state reached - all players are bankrupt");
    return nextId;
}

/**
 * Returns a new state with a single player's record updated.
 */
export function addOrUpdatePlayer(
    state: GameStateDTO,
    player: PlayerDTO
): Record<number, PlayerDTO> {
    return {
        ...state.players,
        [player.id]: player
    };
}

/**
 * Returns a cloned game state with the updated player state.
 */
export function updatePlayerState(state: GameStateDTO, player: PlayerDTO): GameStateDTO {
    return {
        ...state,
        players: addOrUpdatePlayer(state, player)
    };
}

/**
 * Returns a cloned game state with multiple players' states updated.
 */
export function updateMultiplePlayerStates(
    state: GameStateDTO,
    players: PlayerDTO[]
): GameStateDTO {
    const updatedPlayers = players.reduce((acc, player) => ({ ...acc, [player.id]: player }), {
        ...state.players
    });
    return {
        ...state,
        players: updatedPlayers
    };
}

/**
 * Returns an updated record of owned properties with a single property added.
 */
export function addOrUpdateOwnedProperty(
    state: GameStateDTO,
    property: OwnablePropertyDTO
): Record<number, OwnablePropertyDTO> {
    return {
        ...state.ownedProperties,
        [property.position]: property
    };
}

/**
 * Returns an updated record of owned properties with a single property removed.
 */
export function removeOwnedProperty(
    state: GameStateDTO,
    propertyPosition: BoardPosition
): Record<BoardPosition, OwnablePropertyDTO> {
    const { [propertyPosition]: _, ...remainingProperties } = state.ownedProperties;
    return remainingProperties;
}

/**
 * Returns a new state with a single player's record updated.
 */
export function updatedPropertyAndPlayer(
    state: GameStateDTO,
    property: OwnablePropertyDTO,
    player: PlayerDTO
): GameStateDTO {
    return {
        ...state,
        players: addOrUpdatePlayer(state, player),
        ownedProperties: addOrUpdateOwnedProperty(state, property)
    };
}

/**
 * Returns all owned properties belonging to a given player.
 */
export function getPropertiesOwnedByPlayer(
    state: GameStateDTO,
    playerId: PlayerId
): OwnablePropertyDTO[] {
    return Object.values(state.ownedProperties).filter((p) => p.ownerId === playerId);
}

/**
 * Returns player updated with increased balance.
 */
export function increasePlayerBalance(
    state: GameStateDTO,
    playerId: PlayerId,
    money: number
): PlayerDTO {
    const player = { ...state.players[playerId] };
    player.balance += money;
    return player;
}

/**
 * Returns player updated with decreased balance.
 */
export function decreasePlayerBalance(
    state: GameStateDTO,
    playerId: PlayerId,
    money: number
): PlayerDTO {
    const player = { ...state.players[playerId] };
    player.balance -= money;
    return player;
}

/**
 * Returns player's balance from state.
 */
export function getPlayerBalance(state: GameStateDTO, playerId: PlayerId): number {
    return state.players[playerId].balance;
}

/**
 * Returns all players in the game, besides the active player, who are not bankrupt or have left the game.
 */
export function getOtherExistingPlayers(state: GameStateDTO): PlayerDTO[] {
    return Object.values(state.players).filter(
        (p) => p.stage !== "BANKRUPT" && p.stage !== "LEFT_GAME" && p.id !== state.activePlayerId
    );
}

/**
 * Finds the key by max value for a given record.
 * @param record
 * @returns
 */
export const findMaxKey = (record: Record<number, number>): number | undefined => {
    const keys = Object.keys(record);

    if (keys.length === 0) return undefined;

    const maxStringKey = keys.reduce((maxKey, currentKey) =>
        record[Number(currentKey)] > record[Number(maxKey)] ? currentKey : maxKey
    );

    return Number(maxStringKey);
};

/**
 * Resolves the static ownable property config for a board position using the
 * board ID stored in state. Returns undefined if the position is not ownable.
 */
export function getOwnablePropertyConfig(
    state: GameStateDTO,
    position: BoardPosition
): OwnablePropertyConfig | undefined {
    return getOwnableConfig(getBoardConfig(state.boardId), position);
}

/**
 * Returns all board positions that share the same block as the given position,
 * resolved from the board ID stored in state.
 */
export function getBlockPropertyPositions(
    state: GameStateDTO,
    position: BoardPosition
): BoardPosition[] {
    return getBlockPositions(getBoardConfig(state.boardId), position);
}

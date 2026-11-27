import { GameStateDTO } from "../../GameState";
import { getNextAvailablePlayer, getOwnablePropertyConfig } from "../utils";
import { PlayerDTO, PlayerId } from "@/app/game/player/Player";
import { OwnablePropertyDTO } from "@/app/game/property/OwnableProperty";

export function bankrupt(state: GameStateDTO, payload: { playerId: PlayerId }): GameStateDTO {
    const { playerId } = payload;
    const bankruptPlayer = state.players[playerId];

    let activePlayer = state.activePlayerId;
    let players = { ...state.players };
    let ownedProperties = { ...state.ownedProperties };

    players = liquidateAndPayDueRent(state, playerId, bankruptPlayer, ownedProperties, players);

    players = {
        ...players,
        [playerId]: { ...players[playerId], stage: "BANKRUPT", balance: 0 }
    };

    const advanceResult = advancePlayerIfActiveIsBankrupted(state, playerId, activePlayer, players);
    activePlayer = advanceResult.activePlayer;
    players = advanceResult.players;

    const trades = state.trades.filter((t) => t.initiator !== playerId && t.acceptor !== playerId);

    ownedProperties = Object.fromEntries(
        Object.entries(ownedProperties).filter(([_, p]) => p.ownerId !== playerId)
    );

    return {
        ...state,
        players,
        ownedProperties,
        activePlayerId: activePlayer,
        trades
    };
}

/**
 * Advance player if active player has bankrupted.
 */
function advancePlayerIfActiveIsBankrupted(
    state: GameStateDTO,
    playerId: PlayerId,
    activePlayer: PlayerId,
    players: Record<PlayerId, PlayerDTO>
): { activePlayer: number; players: Record<number, PlayerDTO> } {
    if (state.activePlayerId === playerId) {
        const nextId = getNextAvailablePlayer(state);
        return {
            activePlayer: nextId,
            players: {
                ...players,
                [nextId]: { ...players[nextId], stage: "ROLL_DICE" }
            }
        };
    }
    return { activePlayer, players };
}

/**
 * Calculate liquidation value of all player's assets.
 * Then pays off the due rent partially or fully.
 */
function liquidateAndPayDueRent(
    state: GameStateDTO,
    playerId: PlayerId,
    bankruptPlayer: PlayerDTO,
    ownedProperties: Record<number, OwnablePropertyDTO>,
    players: Record<number, PlayerDTO>
): Record<number, PlayerDTO> {
    const rentOwed = Math.abs(Math.min(0, bankruptPlayer.balance));
    // Skip this process if no rent is due
    if (rentOwed === 0) {
        return players;
    }

    const playerProperties = Object.values(ownedProperties).filter((p) => p.ownerId === playerId);
    let liquidationValue = 0;

    for (const property of playerProperties) {
        const config = getOwnablePropertyConfig(state, property.position);
        if (!config) continue;
        liquidationValue += (property.numHouses * config.cost) / 2;
        liquidationValue += config.cost / 2;
    }

    const landedProperty = ownedProperties[bankruptPlayer.boardPosition];
    if (landedProperty && landedProperty.ownerId !== -1) {
        const rentRecipient = landedProperty.ownerId;
        const paymentAmount = Math.min(liquidationValue, rentOwed);

        return {
            ...players,
            [rentRecipient]: {
                ...players[rentRecipient],
                balance: players[rentRecipient].balance + paymentAmount
            }
        };
    }

    return players;
}

import { GameStateDTO } from "../../GameState";
import { buyOwnableProperty, OwnablePropertyDTO } from "../../../property/OwnableProperty";
import { getBlockPropertyPositions, getOwnablePropertyConfig } from "../utils";
import { payRent } from "../payRent";
import { Trade } from "@/app/game/trades/Trade";
import { BoardPosition } from "@/app/game/constants";
import { PlayerDTO, PlayerId } from "@/app/game/player/Player";

export function acceptTrade(state: GameStateDTO, payload: { tradeId: number }): GameStateDTO {
    const { tradeId } = payload;
    const trade = state.trades.find((t) => t.id === tradeId);
    if (!trade) return state;

    const ownedProperties = transferProperties(state, trade);
    const { players, initiatorPrevBalance, acceptorPrevBalance } = transferCash(state, trade);
    const trades = state.trades.filter((t) => t.id !== tradeId);

    let updated: GameStateDTO = { ...state, ownedProperties, players, trades };

    // If either player was in NEGATIVE_BALANCE, apply their trade proceeds
    // toward the outstanding rent debt.
    const initiatorPlayer = updated.players[trade.initiator];
    const acceptorPlayer = updated.players[trade.acceptor];

    if (initiatorPrevBalance < 0) {
        const property = updated.ownedProperties[initiatorPlayer.boardPosition];
        updated = payRent(updated, initiatorPlayer, property, Math.abs(initiatorPrevBalance));
    }
    if (acceptorPrevBalance < 0) {
        const property = updated.ownedProperties[acceptorPlayer.boardPosition];
        updated = payRent(updated, acceptorPlayer, property, Math.abs(acceptorPrevBalance));
    }

    return updated;
}

function transferCash(
    state: GameStateDTO,
    trade: Trade
): {
    players: Record<PlayerId, PlayerDTO>;
    initiatorPrevBalance: number;
    acceptorPrevBalance: number;
} {
    const initiator = { ...state.players[trade.initiator] };
    const acceptor = { ...state.players[trade.acceptor] };

    const initiatorPrevBalance = initiator.balance;
    const acceptorPrevBalance = acceptor.balance;
    initiator.balance = initiatorPrevBalance - trade.initiatorCashOffer + trade.acceptorCashOffer;
    acceptor.balance = acceptorPrevBalance - trade.acceptorCashOffer + trade.initiatorCashOffer;

    return {
        players: {
            ...state.players,
            [trade.initiator]: initiator,
            [trade.acceptor]: acceptor
        },
        initiatorPrevBalance,
        acceptorPrevBalance
    };
}

function transferProperties(
    state: GameStateDTO,
    trade: Trade
): Record<BoardPosition, OwnablePropertyDTO> {
    let ownedProperties = { ...state.ownedProperties };

    for (const pos of trade.initiatorTradeIns) {
        ownedProperties = {
            ...ownedProperties,
            [pos]: transferProperty(state, ownedProperties, pos, trade.acceptor)
        };
    }
    for (const pos of trade.acceptorTradeIns) {
        ownedProperties = {
            ...ownedProperties,
            [pos]: transferProperty(state, ownedProperties, pos, trade.initiator)
        };
    }

    return ownedProperties;
}

/**
 * Transfers a property to a new owner and recalculates the whole-block rent bonus.
 * Houses are guaranteed to be 0 on all traded properties (enforced by validation),
 * so no per-house rent recalculation is needed.
 */
function transferProperty(
    state: GameStateDTO,
    ownedProperties: Record<number, OwnablePropertyDTO>,
    position: number,
    newOwnerId: number
): OwnablePropertyDTO {
    const property = ownedProperties[position];
    const config = getOwnablePropertyConfig(state, position);
    if (!property || !config) return property;

    const blockPositions = getBlockPropertyPositions(state, position);
    const hasWholeBlock = blockPositions.every(
        (pos) => pos === position || ownedProperties[pos]?.ownerId === newOwnerId
    );

    return buyOwnableProperty(property, newOwnerId, config.baseRent, hasWholeBlock);
}

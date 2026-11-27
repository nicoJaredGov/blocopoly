import { GameStateDTO } from "../../GameState";
import { Trade } from "../../../trades/Trade";
import { getBlockPropertyPositions, getPlayerBalance } from "../utils";

/**
 * Returns true if any property in the same block as the given position
 * has at least one house built on it.
 */
function blockHasHouses(state: GameStateDTO, position: number): boolean {
    return getBlockPropertyPositions(state, position).some(
        (pos) => (state.ownedProperties[pos]?.numHouses ?? 0) > 0
    );
}

/**
 * Validates that both parties in a trade still own their offered properties,
 * that no offered property belongs to a block with houses on it,
 * and that both can cover their respective cash offers.
 */
export function isValidTradeTerms(state: GameStateDTO, trade: Trade): boolean {
    // Initiator must own all their offered properties, none in a block with houses
    for (const pos of trade.initiatorTradeIns) {
        if (state.ownedProperties[pos]?.ownerId !== trade.initiator) return false;
        if (blockHasHouses(state, pos)) return false;
    }

    // Recipient must own all their offered properties, none in a block with houses
    for (const pos of trade.acceptorTradeIns) {
        if (state.ownedProperties[pos]?.ownerId !== trade.acceptor) return false;
        if (blockHasHouses(state, pos)) return false;
    }

    // Initiator must be able to cover their cash offer
    if (trade.initiatorCashOffer > 0) {
        const balance = getPlayerBalance(state, trade.initiator);
        if (balance < trade.initiatorCashOffer) return false;
    }

    // Recipient must be able to cover their cash offer
    if (trade.acceptorCashOffer > 0) {
        const balance = getPlayerBalance(state, trade.acceptor);
        if (balance < trade.acceptorCashOffer) return false;
    }

    return true;
}

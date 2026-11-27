import { BoardPosition } from "../constants";

/**
 * Represents a pending trade proposal between two players.
 */
export interface Trade {
    id: number;
    initiator: number;
    acceptor: number;
    initiatorTradeIns: BoardPosition[];
    initiatorCashOffer: number;
    acceptorTradeIns: BoardPosition[];
    acceptorCashOffer: number;
    //TODO: trade get out of jail free cards
}

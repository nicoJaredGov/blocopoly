import { BidTypeValue } from "../auction/BidType";
import { BoardPosition } from "../constants";
import { PlayerId } from "../player/Player";
import { Trade } from "../trades/Trade";

export type GameStateAction =
    | { type: "ROLL_DICE" }
    | { type: "END_TURN" }
    | { type: "USE_JAIL_FREE_CARD" }
    | { type: "BUY_PROPERTY"; payload: { playerId: PlayerId; propertyPosition: BoardPosition } }
    | { type: "SELL_PROPERTY"; payload: { playerId: PlayerId; propertyPosition: BoardPosition } }
    | {
          type: "MORTGAGE_PROPERTY";
          payload: { playerId: PlayerId; propertyPosition: BoardPosition };
      }
    | {
          type: "UNMORTGAGE_PROPERTY";
          payload: { playerId: PlayerId; propertyPosition: BoardPosition };
      }
    | { type: "BUY_HOUSE"; payload: { propertyPosition: BoardPosition } }
    | { type: "SELL_HOUSE"; payload: { playerId: PlayerId; propertyPosition: BoardPosition } }
    | { type: "ADD_TRADE"; payload: Trade }
    | { type: "EDIT_TRADE"; payload: { tradeId: number; updated: Trade } }
    | { type: "REMOVE_TRADE"; payload: { tradeId: number } }
    | { type: "ACCEPT_TRADE"; payload: { tradeId: number } }
    | { type: "BANKRUPT"; payload: { playerId: PlayerId } }
    | { type: "START_AUCTION"; payload: { propertyId: BoardPosition } }
    | { type: "INCREASE_BID"; payload: { playerId: PlayerId; bidType: BidTypeValue } }
    | { type: "END_AUCTION" };
// | { type: "LEAVE_GAME"; payload: { playerId: PlayerId } };

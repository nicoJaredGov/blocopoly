import { mutatePlayerOnVacation, mutatePlayerToJail, PlayerDTO } from "@/app/game/player/Player";
import { GameStateDTO } from "../../GameState";
import {
    getPropertyConfig,
    getRandomChanceCard,
    getRandomCommunityChestCard
} from "@/app/setup/BoardConfig";
import { getBoardConfig } from "@/app/setup/boards/boardRegistry";
import { OWNABLE_PROPERTY_TYPES, PropertyType } from "@/app/game/property/PropertyType";
import { payRent } from "../payRent";
import { resolveCard } from "./resolveCard";
import { payBank } from "../payBank";
import { endTurnForPlayer } from "./endTurn";

/**
 * Applies landing-cell effects after the player's boardPosition has been updated.
 */
export function resolveLanding(state: GameStateDTO, player: PlayerDTO): GameStateDTO {
    let updated = { ...state };
    const boardConfig = getBoardConfig(state.boardId);
    const propertyType = getPropertyConfig(boardConfig, player.boardPosition)?.type;

    switch (propertyType) {
        case PropertyType.GO_TO_JAIL:
            mutatePlayerToJail(player);
            break;

        case PropertyType.VACATION:
            mutatePlayerOnVacation(player, state.vacationPot);
            updated.vacationPot = 0;
            break;

        case OWNABLE_PROPERTY_TYPES:
            const property = state.ownedProperties[player.boardPosition];
            if (!property || property.ownerId === -1 || property.isMortgaged) {
                break;
            }
            if (player.id !== property.ownerId) {
                updated = payRent(updated, player, property, property.rent);
            }
            break;

        case PropertyType.CHANCE:
            const chanceCard = getRandomChanceCard(boardConfig);
            updated = resolveCard(chanceCard.type, chanceCard.data, updated);
            break;

        case PropertyType.COMMUNITY_CHEST:
            const communityChestCard = getRandomCommunityChestCard(boardConfig);
            updated = resolveCard(communityChestCard.type, communityChestCard.data, updated);
            break;

        case PropertyType.INCOME_TAX:
            const incomeTax = Math.round(player.balance * state.incomeTaxRate);
            updated = payBank(updated, player, incomeTax);
            break;

        case PropertyType.WEALTH_TAX:
            const wealthTax = Math.round(player.balance * state.wealthTaxRate);
            updated = payBank(updated, player, wealthTax);
            break;
    }

    return endTurnForPlayer(updated, player);
}

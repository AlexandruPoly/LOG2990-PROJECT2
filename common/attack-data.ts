export interface AttackData {
    success: boolean;
    attackerDice: number;
    defenderDice: number;
    attackerDebuff?: number;
    defenderDebuff?: number;
}
export const DICE_ATTACK = 'damage';
export const DICE_DEFENSE = 'defense';

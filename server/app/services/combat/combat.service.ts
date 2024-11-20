import { D4, D6, EVADE_CHANCE, ICE_DEBUFF, MIN_DICE_VALUE } from '@app/const/const-values';
import { GameDataService } from '@app/services/game-data/game-data.service';
import { MovementService } from '@app/services/movement/movement.service';
import { AttackData, DICE_ATTACK, DICE_DEFENSE } from '@common/attack-data';
import { Character } from '@common/character';
import { N_FLEE_ATTEMPT } from '@common/const';
import { ItemType } from '@common/const-items';
import { TileType } from '@common/const-tile';
import { Coordinate } from '@common/coordinate';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CombatService {
    constructor(
        private gameDataService: GameDataService,
        private movementService: MovementService,
    ) {}

    startCombatInitialize(player1: Character, player2: Character, accessCode: string): Character {
        player1.fleeAttemptRemaining = N_FLEE_ATTEMPT;
        player2.fleeAttemptRemaining = N_FLEE_ATTEMPT;
        player1.playerStat.totalFight++;
        player2.playerStat.totalFight++;
        this.decideInitiative(player1, player2, accessCode);
        return this.gameDataService.getPlayerAttacker(accessCode);
    }

    attack(accessCode: string): AttackData {
        const response: AttackData = { success: false, attackerDice: 0, defenderDice: 0 };
        const attacker: Character = this.gameDataService.getPlayerAttacker(accessCode);
        const defender: Character = this.gameDataService.getPlayerDefender(accessCode);
        const isDebugEnabled = this.gameDataService.getDebugState(accessCode);
        let attackerDamage: number = attacker.damage;
        let defenderDefense: number = defender.defense;

        response.attackerDice = isDebugEnabled ? (attacker.d6Attribute === 'damage' ? D6 : D4) : this.rollBonusDice(attacker, DICE_ATTACK);
        response.defenderDice = isDebugEnabled ? MIN_DICE_VALUE : this.rollBonusDice(defender, DICE_DEFENSE);

        attackerDamage += response.attackerDice;
        defenderDefense += response.defenderDice;

        if (this.verifyIceDebuff(attacker.position, accessCode) && !attacker.inventory.includes(ItemType.IceSkates)) {
            response.attackerDebuff = ICE_DEBUFF;
            attackerDamage -= ICE_DEBUFF;
        }
        if (this.verifyIceDebuff(defender.position, accessCode) && !defender.inventory.includes(ItemType.IceSkates)) {
            response.defenderDebuff = ICE_DEBUFF;
            defenderDefense -= ICE_DEBUFF;
        }

        if (attackerDamage > defenderDefense) {
            attacker.playerStat.totalDamageDealt++;
            defender.playerStat.totalDamageTaken++;
            defender.health--;
            this.gameDataService.setPlayerDefender(accessCode, defender);
            response.success = true;
            return response;
        }
        return response;
    }

    flee(accessCode: string): boolean {
        const playerAttacker = this.gameDataService.getPlayerAttacker(accessCode);
        if (playerAttacker.fleeAttemptRemaining > 0) {
            if (Math.floor(Math.random() * EVADE_CHANCE) + 1 > D6) {
                return true;
            } else {
                playerAttacker.fleeAttemptRemaining--;
                this.gameDataService.setPlayerAttacker(accessCode, playerAttacker);
            }
        }
        return false;
    }

    endTurn(accessCode: string) {
        const currentPlayer: Character = this.gameDataService.getPlayerAttacker(accessCode);
        this.gameDataService.setPlayerAttacker(accessCode, this.gameDataService.getPlayerDefender(accessCode));
        this.gameDataService.setPlayerDefender(accessCode, currentPlayer);
    }

    resetPlayerHealth(accessCode: string) {
        const attacker = this.gameDataService.getPlayerAttacker(accessCode);
        const defender = this.gameDataService.getPlayerDefender(accessCode);
        attacker.health = attacker.maxHealth;
        defender.health = defender.maxHealth;
        this.gameDataService.setPlayerAttacker(accessCode, attacker);
        this.gameDataService.setPlayerDefender(accessCode, defender);
    }

    respawnPlayer(accessCode: string, player: Character) {
        const mapGrid = this.gameDataService.getGameMap(accessCode).mapGrid;
        const characterList = this.gameDataService.getPlayerList(accessCode);
        const respawnPosition = this.movementService.getFirstAvailableTile(mapGrid, player.spawnPosition, player, characterList, false);
        const tilePos = this.gameDataService.getTileString(respawnPosition);
        if (!player.playerStat.totalTileExplored.includes(tilePos)) player.playerStat.totalTileExplored.push(tilePos);
        player.position = respawnPosition;
    }

    dropAllItems(accessCode: string, player: Character) {
        const mapGrid = this.gameDataService.getGameMap(accessCode).mapGrid;
        const characterList = this.gameDataService.getPlayerList(accessCode);
        player.inventory.forEach((item) => {
            const newPos = this.movementService.getFirstAvailableTile(mapGrid, player.position, player, characterList, true);
            const newTile = this.gameDataService.getGameMapTile(accessCode, newPos);
            newTile.itemType = item;
            this.gameDataService.setGameMapTile(accessCode, newPos, newTile);
        });
        player.inventory = [];
    }

    private decideInitiative(player1: Character, player2: Character, accessCode: string) {
        player1.actionsLeft--;
        if (player1.speed >= player2.speed) {
            this.gameDataService.setPlayerAttacker(accessCode, player1);
            this.gameDataService.setPlayerDefender(accessCode, player2);
        } else {
            this.gameDataService.setPlayerAttacker(accessCode, player2);
            this.gameDataService.setPlayerDefender(accessCode, player1);
        }
    }

    private rollBonusDice(player: Character, combatSide: string): number {
        if ((combatSide === 'attacker' && player.d6Attribute === 'damage') || (combatSide === 'defender' && player.d6Attribute === 'defense')) {
            return Math.floor(Math.random() * D6) + 1;
        } else {
            return Math.floor(Math.random() * D4) + 1;
        }
    }

    private verifyIceDebuff(playerPosition: Coordinate, accessCode: string): boolean {
        const tile = this.gameDataService.getGameMapTile(accessCode, playerPosition);
        if (tile && tile.tileType === TileType.Ice) {
            return true;
        }
        return false;
    }
}

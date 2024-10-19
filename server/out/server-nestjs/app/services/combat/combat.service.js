"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CombatService = void 0;
const const_tile_1 = require("../../const/const-tile");
const game_view_service_1 = require("../game-view/game-view.service");
const common_1 = require("@nestjs/common");
let CombatService = exports.CombatService = class CombatService {
    constructor(gameViewService) {
        this.gameViewService = gameViewService;
        this.d4 = 4;
        this.d6 = 6;
        this.evadeChance = 10;
        this.playerOneEvadeAttemptRemaining = 2;
        this.playerTwoEvadeAttemptRemaining = 2;
        this.turnCounter = 0;
    }
    startCombatInitialize(player1, player2, player1Coordinate, player2Coordinate) {
        this.playerOneMaxHealth = player1.health;
        this.playerTwoMaxHealth = player2.health;
        this.playerOnePosition = player1Coordinate;
        this.playerTwoPosition = player2Coordinate;
        this.decideInitiative(player1, player2);
    }
    attack() {
        let attackerDamage = this.playerTurn.damage;
        let defenderDefense = this.playerNotTurn.defense;
        attackerDamage = this.rollBonusDice(this.playerTurn, attackerDamage, 'attacker');
        defenderDefense = this.rollBonusDice(this.playerNotTurn, defenderDefense, 'defender');
        attackerDamage = this.verifyIceDebuff(this.playerOnePosition, attackerDamage, this.gameViewService.gameMap);
        defenderDefense = this.verifyIceDebuff(this.playerTwoPosition, defenderDefense, this.gameViewService.gameMap);
        this.turnCounter++;
        if (attackerDamage > defenderDefense) {
            return true;
        }
        return false;
    }
    evade() {
        this.turnCounter++;
        if (this.turnCounter % 2 === 0) {
            if (this.playerTwoEvadeAttemptRemaining > 0) {
                if (Math.floor(Math.random() * this.evadeChance) + 1 > this.d6) {
                    return true;
                }
                this.playerTwoEvadeAttemptRemaining--;
            }
        }
        else {
            if (this.playerOneEvadeAttemptRemaining > 0) {
                if (Math.floor(Math.random() * this.evadeChance) + 1 > this.d6) {
                    return true;
                }
                this.playerOneEvadeAttemptRemaining--;
            }
        }
        return false;
    }
    endTurn() {
        const temp = this.playerTurn;
        this.playerTurn = this.playerNotTurn;
        this.playerNotTurn = temp;
    }
    resetHealthPlayers(player1, player2) {
        player1.health = this.playerOneMaxHealth;
        player2.health = this.playerTwoMaxHealth;
    }
    decideInitiative(player1, player2) {
        if (player1.speed >= player2.speed) {
            this.playerTurn = player1;
            this.playerNotTurn = player2;
        }
        else {
            this.playerTurn = player2;
            this.playerNotTurn = player1;
        }
    }
    rollBonusDice(player, stat, role) {
        if (role === 'attacker') {
            if (player.d4Attribute === 'damage') {
                return stat + (Math.floor(Math.random() * this.d4) + 1);
            }
            else {
                return stat + (Math.floor(Math.random() * this.d6) + 1);
            }
        }
        else {
            if (player.d4Attribute === 'defense') {
                return stat + (Math.floor(Math.random() * this.d4) + 1);
            }
            else {
                return stat + (Math.floor(Math.random() * this.d6) + 1);
            }
        }
    }
    verifyIceDebuff(playerPosition, stat, map) {
        if (map.mapGrid[playerPosition.x][playerPosition.y].tileType === const_tile_1.TileType.Ice) {
            return stat - 2;
        }
        else
            return stat;
    }
};
exports.CombatService = CombatService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [game_view_service_1.GameViewService])
], CombatService);
//# sourceMappingURL=combat.service.js.map
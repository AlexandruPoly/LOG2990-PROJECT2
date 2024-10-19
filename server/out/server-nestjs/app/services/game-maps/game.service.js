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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const game_map_schema_1 = require("../../model/schema/game-map.schema");
let GameService = exports.GameService = class GameService {
    constructor(gameModel) {
        this.gameModel = gameModel;
    }
    async getGameSummaries() {
        return this.gameModel.find({}, 'mapName mapSize gameMode isVisible lastModified mapImage mapComment').exec();
    }
    async findGameById(id) {
        const game = await this.gameModel.findById(id).exec();
        if (!game) {
            throw new common_1.NotFoundException(`Game with ID ${id} not found or already deleted`);
        }
        return game;
    }
    async create(createGameDto) {
        const existingGame = await this.gameModel.findOne({ mapName: createGameDto.mapName }).exec();
        if (existingGame) {
            throw new common_1.ConflictException(`Game with name ${createGameDto.mapName} already exists`);
        }
        return this.gameModel.create(createGameDto);
    }
    async updateOrCreate(id, updateGameDto) {
        const existingGame = await this.gameModel.findById(id).exec();
        if (!existingGame) {
            return this.gameModel.create(updateGameDto);
        }
        else if (await this.gameModel.findOne({ mapName: updateGameDto.mapName, _id: { $ne: id } }).exec()) {
            throw new common_1.ConflictException(`Game with name ${updateGameDto.mapName} already exists`);
        }
        else {
            return await this.gameModel.findByIdAndUpdate(id, updateGameDto, { new: true }).exec();
        }
    }
    async updateVisibility(id, isVisible) {
        await this.gameModel.findByIdAndUpdate(id, { isVisible }).exec();
    }
    async delete(id) {
        const existingGame = await this.gameModel.findById(id).exec();
        if (!existingGame) {
            throw new common_1.NotFoundException(`Game with ID ${id} not found or already deleted`);
        }
        await this.gameModel.findByIdAndDelete(id).exec();
    }
};
exports.GameService = GameService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(game_map_schema_1.GameMapModel.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], GameService);
//# sourceMappingURL=game.service.js.map
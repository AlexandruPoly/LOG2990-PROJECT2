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
exports.TileDto = void 0;
const const_tile_1 = require("../../../const/const-tile");
const class_transformer_1 = require("class-transformer");
const class_validator_1 = require("class-validator");
const coordinate_dto_1 = require("./coordinate.dto");
class TileDto {
}
exports.TileDto = TileDto;
__decorate([
    (0, class_validator_1.IsEnum)(const_tile_1.TileType),
    __metadata("design:type", Number)
], TileDto.prototype, "tileType", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TileDto.prototype, "tileUrl", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TileDto.prototype, "itemType", void 0);
__decorate([
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => coordinate_dto_1.CoordinateDto),
    __metadata("design:type", coordinate_dto_1.CoordinateDto)
], TileDto.prototype, "tileCoord", void 0);
//# sourceMappingURL=tile.dto.js.map
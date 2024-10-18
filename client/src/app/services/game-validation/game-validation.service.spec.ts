// import { TestBed } from '@angular/core/testing';
// import { Tile } from '@app/interfaces/tile';
// import { mockGameInvalid, mockGameValid } from '@app/mocks/mock-games';
// import { TileType } from 'src/const/const-tile';
// import { GameValidationService } from './game-validation.service';
// describe('GameValidationService', () => {
//     let service: GameValidationService;
//     beforeEach(() => {
//         TestBed.configureTestingModule({});
//         service = TestBed.inject(GameValidationService);
//     });
//     it('should be created', () => {
//         expect(service).toBeTruthy();
//     });
//     it('should return invalid when map name is empty', () => {
//         const invalidGame = { ...mockGameInvalid, mapName: '' };
//         const result = service.validateGameData(invalidGame, 0);
//         expect(result.isValid).toBe(false);
//         expect(result.errorMessage).toBe(
//             'Vous devez corriger la/les erreur(s) suivante(s):<br><br>• Un nom de jeu valide est requis.<br>•' +
//                 ' Une description de jeu valide est requise.<br>' +
//                 '• Chaque porte doit être entre deux murs.<br>• Toutes les cases ne sont ' +
//                 'pas accessibles.<br>• Il doit y avoir 50% de sol.',
//         );
//         expect(result.fields.isNameValid).toBe(false);
//     });
//     it('should return invalid when map description is empty', () => {
//         const invalidGame = { ...mockGameInvalid, mapComment: '' };
//         const result = service.validateGameData(invalidGame, 0);
//         expect(result.isValid).toBe(false);
//         expect(result.errorMessage).toBe(
//             'Vous devez corriger la/les erreur(s) suivante(s):<br><br>• Un nom de jeu valide est requis.<br>• ' +
//                 'Une description de jeu valide est requise.<br>' +
//                 '• Chaque porte doit être entre deux murs.<br>• Toutes les cases' +
//                 ' ne sont pas accessibles.<br>• Il doit y avoir 50% de sol.',
//         );
//         expect(result.fields.isDescriptionValid).toBe(false);
//     });
//     it('should return invalid when there are spawn points to place', () => {
//         const result = service.validateGameData(mockGameInvalid, 1);
//         expect(result.isValid).toBe(false);
//         expect(result.errorMessage).toBe(
//             'Vous devez corriger la/les erreur(s) suivante(s):<br><br>• Un nom de jeu valide ' +
//                 'est requis.<br>• Une description de jeu valide est requise.<br>' +
//                 '• Tous les points de spawn doivent être placés.<br>• Chaque porte doit' +
//                 ' être entre deux murs.<br>• Toutes les cases ne sont pas accessibles.<br>• Il doit y avoir 50% de sol.',
//         );
//     });
//     it('should return valid when all fields are correctly populated', () => {
//         const result = service.validateGameData(mockGameValid, 0);
//         expect(result.isValid).toBe(true);
//         expect(result.errorMessage).toBe('Vous devez corriger la/les erreur(s) suivante(s):<br><br>');
//         expect(result.fields.isNameValid).toBe(true);
//         expect(result.fields.isDescriptionValid).toBe(true);
//     });
//     describe('isWall()', () => {
//         let mapGrid: Tile[][];
//         const BOUNDARY = 3;
//         beforeEach(() => {
//             mapGrid = mockGameInvalid.mapGrid;
//         });
//         it('should return 1 if the row is out of bounds', () => {
//             const result = service['isWall'](mapGrid, -1, 1, BOUNDARY, BOUNDARY);
//             expect(result).toBe(1);
//         });
//         it('should return 1 if the column is out of bounds', () => {
//             const result = service['isWall'](mapGrid, 1, BOUNDARY, BOUNDARY, BOUNDARY);
//             expect(result).toBe(1);
//         });
//         it('should return 1 if the tile is a wall', () => {
//             const result = service['isWall'](mapGrid, 2, 0, BOUNDARY, BOUNDARY);
//             expect(result).toBe(1);
//         });
//         it('should return 0 if the tile is not a wall and within bounds', () => {
//             const result = service['isWall'](mapGrid, 0, 0, BOUNDARY, BOUNDARY);
//             expect(result).toBe(0);
//         });
//     });
//     describe('verifyOutOfBound()', () => {
//         it('should return true if the number lower out of bound', () => {
//             const result = service['verifyOutOfBound'](-1, 1);
//             expect(result).toBe(true);
//         });
//         it('should return true if the number higher out of bound', () => {
//             const result = service['verifyOutOfBound'](2, 1);
//             expect(result).toBe(true);
//         });
//         it('should return fa if the number is within bound', () => {
//             const result = service['verifyOutOfBound'](1, 2);
//             expect(result).toBe(false);
//         });
//     });
//     describe('verifyEachDoorBetweenTwoWall()', () => {
//         let mapGrid: Tile[][];
//         it('should return false if a door is not between two walls', () => {
//             mapGrid = mockGameInvalid.mapGrid;
//             const result = service['verifyEachDoorBetweenTwoWall'](mapGrid);
//             expect(result).toBe(false);
//         });
//         it('should return true if all doors are between two walls', () => {
//             mapGrid = mockGameValid.mapGrid;
//             const result = service['verifyEachDoorBetweenTwoWall'](mapGrid);
//             expect(result).toBe(true);
//         });
//     });
//     describe('verifyDoorBetweenTwoWall()', () => {
//         let mapGrid: Tile[][];
//         let row = 3;
//         let col = 3;
//         let rows: number;
//         let cols: number;

//         beforeEach(() => {
//             mapGrid = [
//                 [
//                     { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 0 } },
//                     { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 0 } },
//                     { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 2, y: 0 } },
//                 ],
//                 [
//                     { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 1 } },
//                     { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 1 } },
//                     { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 2, y: 1 } },
//                 ],
//                 [
//                     { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 0, y: 2 } },
//                     { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 1, y: 2 } },
//                     { tileType: TileType.Ground, tileUrl: '', tileCoord: { x: 2, y: 2 } },
//                 ],
//             ];
//         });
//         it('should return false if a door is not between two walls', () => {
//             mapGrid[1][1].tileType = TileType.ClosedDoor;
//             row = 1;
//             col = 1;
//             const result = service['verifyDoorBetweenTwoWall'](mapGrid, row, col, rows, cols);
//             expect(result).toBe(false);
//         });
//         it('should return true if a door is between two walls', () => {
//             mapGrid[1][1].tileType = TileType.ClosedDoor;
//             mapGrid[0][1].tileType = TileType.Wall;
//             mapGrid[2][1].tileType = TileType.Wall;
//             row = 1;
//             col = 1;
//             const result = service['verifyDoorBetweenTwoWall'](mapGrid, row, col, rows, cols);
//             expect(result).toBe(true);
//         });
//         it('should return true if a door is between a wall and the side', () => {
//             mapGrid[1][0].tileType = TileType.ClosedDoor;
//             mapGrid[1][1].tileType = TileType.Wall;
//             row = 1;
//             col = 0;
//             const result = service['verifyDoorBetweenTwoWall'](mapGrid, row, col, rows, cols);
//             expect(result).toBe(true);
//         });
//         it('should return false if a door is between more than two walls', () => {
//             mapGrid[1][1].tileType = TileType.ClosedDoor;
//             mapGrid[1][0].tileType = TileType.Wall;
//             mapGrid[1][2].tileType = TileType.Wall;
//             mapGrid[0][1].tileType = TileType.Wall;
//             row = 1;
//             col = 0;
//             const result = service['verifyDoorBetweenTwoWall'](mapGrid, row, col, rows, cols);
//             expect(result).toBe(false);
//         });
//         it('should return false if a door is only one wall', () => {
//             mapGrid[1][1].tileType = TileType.ClosedDoor;
//             mapGrid[1][0].tileType = TileType.Wall;
//             row = 1;
//             col = 0;
//             const result = service['verifyDoorBetweenTwoWall'](mapGrid, row, col, rows, cols);
//             expect(result).toBe(false);
//         });
//     });
//     describe('verify50PercentAreGround()', () => {
//         let mapGrid: Tile[][];

//         it('should return false if there is less than 50% ground', () => {
//             mapGrid = mockGameInvalid.mapGrid;
//             const result = service['verify50PercentAreGround'](mapGrid);
//             expect(result).toBe(false);
//         });
//         it('should return true if there is 50% ground', () => {
//             mapGrid = mockGameValid.mapGrid;
//             const result = service['verify50PercentAreGround'](mapGrid);
//             expect(result).toBe(true);
//         });
//     });
//     describe('verifyAllTilesAreAccessible()', () => {
//         let mapGrid: Tile[][];

//         it('should return false if not all tiles are accessible', () => {
//             mapGrid = mockGameInvalid.mapGrid;
//             const result = service['verifyAllTilesAreAccessible'](mapGrid);
//             expect(result).toBe(false);
//         });

//         it('should return true if all tiles are accessible', () => {
//             mapGrid = mockGameValid.mapGrid;
//             const result = service['verifyAllTilesAreAccessible'](mapGrid);
//             expect(result).toBe(true);
//         });

//         it('return false if all tiles are not accessible', () => {
//             mapGrid = [[{ tileType: TileType.Wall, tileUrl: '', tileCoord: { x: 0, y: 0 } }]];
//             const result = service['verifyAllTilesAreAccessible'](mapGrid);
//             expect(result).toBe(false);
//         });
//     });
// });

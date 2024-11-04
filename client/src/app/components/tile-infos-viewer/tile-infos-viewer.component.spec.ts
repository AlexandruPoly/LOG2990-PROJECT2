import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TileInfosViewerComponent } from '@app/components/tile-infos-viewer/tile-infos-viewer.component';
import { TileInfosService } from '@app/services/tile-infos-service/tile-infos.service';
import { Character } from '@common/character';
import { TileType } from '@common/const-tile';
import { Tile } from '@common/tile';
import { TileEffect } from 'src/const/const-time-effect';

describe('TileInfosViewerComponent', () => {
    let component: TileInfosViewerComponent;
    let fixture: ComponentFixture<TileInfosViewerComponent>;
    let mockTileInfosService: Partial<TileInfosService>;

    beforeEach(async () => {
        const mockTileSignal: WritableSignal<Tile | null> = signal(null);
        const mockCharacterSignal: WritableSignal<Character | null> = signal(null);

        mockTileInfosService = {
            tile: mockTileSignal,
            character: mockCharacterSignal,
        };

        await TestBed.configureTestingModule({
            imports: [TileInfosViewerComponent],
            providers: [{ provide: TileInfosService, useValue: mockTileInfosService }],
        }).compileComponents();

        fixture = TestBed.createComponent(TileInfosViewerComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    describe('getEffect', () => {
        it('should return the default effect when tileType is null', () => {
            const effect = component.getEffect(null);
            expect(effect).toEqual(TileEffect.DefaultEffect);
        });

        it('should return the correct effect for TileType.Ground', () => {
            const effect = component.getEffect(TileType.Ground);
            expect(effect).toEqual(TileEffect.GroundEffect);
        });

        it('should return the correct effect for TileType.Water', () => {
            const effect = component.getEffect(TileType.Water);
            expect(effect).toEqual(TileEffect.WaterEffect);
        });
    });

    describe('getTile', () => {
        it('should return the tile from the service when available', () => {
            const testTile: Tile = { tileUrl: 'test-url' } as Tile;
            if (mockTileInfosService.tile) mockTileInfosService.tile.set(testTile);
            fixture.detectChanges();

            const tile = component.getTile();
            expect(tile).toEqual(testTile);
        });

        it('should return a default tile when service tile is null', () => {
            if (mockTileInfosService.tile) mockTileInfosService.tile.set(null);
            fixture.detectChanges();

            const tile = component.getTile();
            expect(tile?.tileUrl).toEqual('assets/ITEM_FRAME.png');
        });
    });

    describe('getCharacter', () => {
        it('should return the character from the service when available', () => {
            const testCharacter: Character = { name: 'Test Character' } as Character;
            if (mockTileInfosService.character) mockTileInfosService.character.set(testCharacter);
            fixture.detectChanges();

            const character = component.getCharacter();
            expect(character).toEqual(testCharacter);
        });

        it('should return null when service character is null', () => {
            if (mockTileInfosService.character) mockTileInfosService.character.set(null);
            fixture.detectChanges();

            const character = component.getCharacter();
            expect(character).toBeNull();
        });
    });
});

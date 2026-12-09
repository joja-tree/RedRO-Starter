import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('Core/Client.js', () => ({
	default: { loadFile: (_path, success) => success(new Uint8Array()) }
}));
vi.mock('DB/Loaders/LuaRuntime.js', () => ({
	lua: { ctx: {}, mountFile: vi.fn(), unmountFile: vi.fn(), doFile: vi.fn(), doStringSync: vi.fn() }
}));

import { lua } from 'DB/Loaders/LuaRuntime.js';
import WorldMap from 'DB/Map/WorldMap.js';
import { createMapLoaders } from 'DB/Map/MapLoaders.js';
import TextEncoding from 'Utils/CodepageManager.js';

const original = [...WorldMap];
afterEach(() => WorldMap.splice(0, WorldMap.length, ...original));

describe('world map display-name encoding', () => {
	it.each([
		['windows-1252', '엘더윌로우', 'Elder Willow'],
		['windows-1252', '오크워리어', 'Orc Warrior'],
		['windows-1252', 'Custom Willow', 'Custom Willow'],
		['windows-1252', 'Unknown caption', 'Unknown caption'],
		['windows-949', '엘더윌로우', '엘더윌로우']
	])('resolves the separate monster caption for %s: %s', async (charset, caption, expected) => {
		const bytes = text => TextEncoding.encode(text, 'windows-949');
		lua.doStringSync.mockImplementation(() => {
			lua.ctx.AddWorldMapCategory(bytes('worldmap.jpg'), bytes('Midgard'), bytes('main'));
			lua.ctx.AddMapToWorld(106, bytes('main'), bytes('gef_fild10.rsw'), 1, 2, 11, 12, bytes(caption), bytes('44'), 0);
		});
		await new Promise(resolve => createMapLoaders(() => charset).loadWorldMapInfo('data/worldviewdata/', resolve));
		expect(WorldMap[0].maps[0]).toMatchObject({
			id: 'gef_fild10', name: expected, left: 1, top: 2, width: 10, height: 10, moblevel: '44', type: 0
		});
	});

	it('uses the user charset for names and keeps resource IDs unchanged', async () => {
		const bytes = text => Uint8Array.from(text, char => char.charCodeAt(0));
		lua.doStringSync.mockImplementation(() => {
			lua.ctx.AddWorldMapCategory(bytes('worldmap.jpg'), new Uint8Array([0xcc, 0xe8, 0xf0]), bytes('main'));
			lua.ctx.AddMapToWorld(
				1,
				bytes('main'),
				bytes('prontera.rsw'),
				0,
				0,
				10,
				10,
				new Uint8Array([0xcf, 0xf0, 0xee, 0xed, 0xf2, 0xe5, 0xf0, 0xe0]),
				null,
				0
			);
		});
		const loaders = createMapLoaders(() => 'windows-1251');
		await new Promise(resolve => loaders.loadWorldMapInfo('data/worldviewdata/', resolve));
		expect(WorldMap[0].name).toBe('Мир');
		expect(WorldMap[0].id).toBe('worldmap.jpg');
		expect(WorldMap[0].maps[0].id).toBe('prontera');
		expect(WorldMap[0].maps[0].name).toBe('Пронтера');
	});
});

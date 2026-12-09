import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('Core/Client.js', () => ({
	default: { loadFile: vi.fn((path, loaded) => loaded(`asset:${path}`)) }
}));
vi.mock('Core/Configs.js', () => ({ default: { get: (_key, fallback) => fallback } }));
vi.mock('Core/Preferences.js', () => ({
	default: { get: () => ({ show: true, save: vi.fn() }) }
}));
vi.mock('Controls/KeyEventHandler.js', () => ({ default: {} }));
vi.mock('Renderer/Renderer.js', () => ({ default: { width: 1280, height: 1041 } }));
vi.mock('Renderer/MapRenderer.js', () => ({ default: { currentMap: 'prontera.gat' } }));
vi.mock('Engine/SessionStorage.js', () => ({ default: {} }));
vi.mock('DB/Loaders/LuaRuntime.js', () => ({ lua: { ctx: {} } }));
vi.mock('DB/DBManager.js', async () => {
	const { createMapDatabase } = await import('DB/Map/MapDatabase.js');
	const { MapDatabase } = createMapDatabase({ getMessage: () => 'Unknown map' }, () => 'windows-1252');
	return {
		default: {
			INTERFACE_PATH: 'data/texture/interface/',
			getMapName: (...args) => MapDatabase.getMapName(...args),
			getNavigationMapMonsters: () => [],
			getTownInfo: () => []
		}
	};
});
vi.mock('UI/UIManager.js', () => ({ default: { addComponent: component => component } }));
vi.mock('UI/GUIComponent.js', () => ({
	default: class {
		static MouseMode = { STOP: 1 };
		constructor() {
			this._host = document.createElement('div');
			this._host.attachShadow({ mode: 'open' });
		}
		getRoot() {
			return this._host.shadowRoot;
		}
	}
}));
vi.mock('UI/Components/Navigation/Navigation.js', () => ({
	default: { show: vi.fn(), focus: vi.fn(), navigateToMap: vi.fn(), getRoot: () => document.createElement('div') }
}));
vi.mock('UI/Components/WorldMap/WorldMapServiceOverlay.js', () => ({
	renderWorldMapServiceOverlay: vi.fn(),
	clearWorldMapServiceOverlay: vi.fn()
}));
vi.mock('UI/Components/Navigation/NavigationRouteState.js', () => ({ getNavigationRoute: () => null }));

import Client from 'Core/Client.js';
import Navigation from 'UI/Components/Navigation/Navigation.js';
import MAPS from 'DB/Map/WorldMap.js';
import { MapTable, setLegacyMapName } from 'DB/Map/MapDatabase.js';
import WorldMap from 'UI/Components/WorldMap/WorldMap.js';

const originalMaps = [...MAPS];
const originalEntry = MapTable['gefenia04.rsw'];

beforeEach(() => {
	vi.clearAllMocks();
	delete MapTable['gefenia04.rsw'];
	MAPS.splice(0, MAPS.length, {
		id: 'worldmap.jpg',
		name: 'Midgard',
		ep_from: 0,
		ep_to: 99,
		maps: [
			{
				id: 'gefenia04',
				name: '게페니아 던전 4층',
				type: 0,
				index: 15,
				ep_from: 0,
				ep_to: 99,
				left: 410,
				top: 649,
				width: 90,
				height: 34
			},
			{
				id: 'gefenia04',
				name: '게페니아 던전',
				type: 1,
				index: 15,
				ep_from: 0,
				ep_to: 99,
				left: 606,
				top: 568,
				width: 20,
				height: 20
			}
		]
	});
	WorldMap.getRoot().innerHTML = WorldMap.render();
	document.body.appendChild(WorldMap._host);
	WorldMap.init();
});

afterEach(() => {
	WorldMap.onRemove();
	WorldMap._host.remove();
	MAPS.splice(0, MAPS.length, ...originalMaps);
	if (originalEntry) MapTable['gefenia04.rsw'] = originalEntry;
	else delete MapTable['gefenia04.rsw'];
});

describe('world-map marker and hover localization', () => {
	it.each([
		['installed English table', 'Geffenia area 4', 'Geffenia area 4'],
		['built-in English fallback', null, 'Geffenia'],
		['custom loaded translation', 'Custom Geffenia', 'Custom Geffenia']
	])('shares the %s between the marker, tooltip, and navigation', (_source, loaded, expected) => {
		if (loaded) setLegacyMapName(0, 'gefenia04.rsw', loaded);
		WorldMap.onAppend();
		const root = WorldMap.getRoot();
		const markers = root.querySelectorAll('.section[id="gefenia04"]');
		expect(markers).toHaveLength(2);
		for (const [index, marker] of Array.from(markers).entries()) {
			const caption = marker.querySelector('.displayname');
			expect(caption.textContent).toBe(expected);
			expect(marker.dataset.displayname).toBe(expected);
			const original = MAPS[0].maps[index];
			expect(parseFloat(marker.style.left)).toBeCloseTo((original.left / 1280) * 100);
			expect(parseFloat(marker.style.top)).toBeCloseTo((original.top / 1024) * 100);
			expect(parseFloat(marker.style.width)).toBeCloseTo((original.width / 1280) * 100);
			expect(parseFloat(marker.style.height)).toBeCloseTo((original.height / 1024) * 100);
			caption.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
			expect(root.querySelector('.tooltip-mapname').textContent).toBe(expected);
			expect(root.querySelector('.tooltip-mapid').textContent).toBe('gefenia04');
			expect(root.querySelector('#map-tooltip').style.display).toBe('flex');
			expect(Client.loadFile).toHaveBeenCalledWith(
				'data/texture/interface/map/gefenia04.bmp',
				expect.any(Function)
			);
			expect(root.querySelector('.tooltip-img').style.backgroundImage).toContain('map/gefenia04.bmp');
			caption.click();
			expect(Navigation.navigateToMap).toHaveBeenCalledWith('gefenia04', expected);
			expect(Navigation.show).toHaveBeenCalledTimes(index + 1);
			expect(Navigation.focus).toHaveBeenCalledTimes(index + 1);
			expect(MAPS[0].maps[index].name).toBe(index === 0 ? '게페니아 던전 4층' : '게페니아 던전');
			expect(MAPS[0].maps[index].id).toBe('gefenia04');
		}
	});
});

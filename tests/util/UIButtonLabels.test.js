import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('DB/DBManager.js', () => ({
	default: { INTERFACE_PATH: 'data/interface/', getMessage: (_id, fallback) => fallback }
}));
vi.mock('Core/Client.js', () => ({
	default: { loadFile: (_path, loaded) => loaded('data:image/png;base64,AA==') }
}));
vi.mock('Loaders/Targa.js', () => ({ default: class {} }));
vi.mock('UI/WhenDrawn.js', () => ({ default: (_node, drawn) => drawn() }));

import 'UI/Elements/UIButton.js';

afterEach(() => document.body.replaceChildren());

describe('translated custom buttons', () => {
	it('keeps disabled click suppression and re-enabling behavior', () => {
		const button = document.createElement('ui-button');
		button.setAttribute('bg', 'btn_cancel.bmp');
		button.disabled = true;
		const clicked = vi.fn();
		button.addEventListener('click', clicked);
		document.body.appendChild(button);
		expect(button.textContent).toBe('Cancel');
		expect(button.style.opacity).toBe('0.5');
		button.click();
		expect(clicked).not.toHaveBeenCalled();
		button.disabled = false;
		button.click();
		expect(clicked).toHaveBeenCalledOnce();
		expect(button.getAttribute('bg')).toBe('btn_cancel.bmp');
	});
});

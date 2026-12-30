import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const advancedSource = readFileSync(new URL('../src/js/settings-advanced.js', import.meta.url), 'utf8');
const coreSource = readFileSync(new URL('../src/js/settings-core.js', import.meta.url), 'utf8');

function fakeEl(tag, className = '', textContent = '') {
    const el = { tag, className, textContent, children: [], attributes: {} };
    Object.defineProperty(el, 'innerHTML', {
        get() { return ''; },
        set() { el.children.length = 0; }
    });
    el.appendChild = child => { el.children.push(child); return child; };
    el.setAttribute = (name, value) => { el.attributes[name] = value; };
    el.classList = {
        contains: name => el.className.split(' ').includes(name)
    };
    return el;
}

test('Prepare Oda migration is enabled, focusable and activates the exporter', () => {
    const list = fakeEl('ul');
    const view = { querySelector: () => list };
    let registered;
    let exports = 0;
    const UI = {
        KEY: { LEFT: 37, RIGHT: 39 },
        $: () => view,
        el: fakeEl,
        children: el => el.children,
        register: (name, definition) => { registered = definition; }
    };
    const ctx = vm.createContext({
        UI,
        LAUNCHER_CONFIG: { devLogUrl: '' },
        OdaMigration: { exportForOda: () => { exports++; } }
    });
    ctx.window = ctx;
    vm.runInContext(advancedSource, ctx);
    vm.runInContext(coreSource, ctx);

    const entries = ctx.SettingsAdvanced.entries();
    const odaEntry = entries.find(entry => entry.label === 'Prepare Oda migration');
    assert.ok(odaEntry);
    assert.notEqual(odaEntry.disabled, true);

    ctx.SettingsCore.registerList('advanced', () => entries, [], false);
    registered.onShow();
    const row = list.children.find(item => item._item === odaEntry);
    assert.ok(row);
    assert.equal(row.className.includes('setting-row-disabled'), false);
    assert.equal(row.attributes['aria-disabled'], undefined);
    assert.equal(registered.rows().some(items => items.includes(row)), true);

    registered.activate(odaEntry);
    assert.equal(exports, 1);
});

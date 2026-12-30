import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/css/style.css', import.meta.url), 'utf8');

test('Home shows the Oda migration notice without adding another remote-focus target', () => {
    assert.match(html, /<aside id="oda-migration-notice" class="oda-migration-notice">/);
    assert.match(html, /Arn0\+ is migrating to Oda\. Install Oda from Apps2Samsung, then follow Settings → Advanced → Prepare Oda migration\./);
    assert.match(css, /\.oda-migration-notice\s*\{[^}]*position:\s*absolute;[^}]*top:\s*24px;[^}]*left:\s*50%;[^}]*transform:\s*translateX\(-50%\);[^}]*white-space:\s*nowrap;[^}]*pointer-events:\s*none;/);
});

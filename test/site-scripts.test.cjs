'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const root = path.join(__dirname, '../dist');
const html = ['index.html','novelflow.html','earnnovel.html','assets/activity.js'].map(name=>fs.readFileSync(path.join(root,name),'utf8')).join('\n');

test('shipped browser scripts parse and local asset references resolve', () => {
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(inline.length);
  for (const [,source] of inline) new vm.Script(source, {filename:'index.html'});
  const files = fs.readdirSync(path.join(root,'assets'),{recursive:true});
  for (const name of files.filter(name => name.endsWith('.js'))) {
    new vm.Script(fs.readFileSync(path.join(root,'assets',name),'utf8'),{filename:name});
  }
  for (const [,asset,version] of html.matchAll(/['"](assets\/[a-zA-Z0-9_./-]+\.(?:css|webp|js|woff2))(?:\?v=([0-9a-f]+))?['"]/g)) {
    const file = path.join(root,asset);
    assert.ok(fs.existsSync(file), asset);
    if (version) assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,version.length),version,asset);
  }
});

test('the stylesheet serves real WOFF2 files for every declared font subset', () => {
  const css = fs.readFileSync(path.join(root, 'assets/vendor/any.css'), 'utf8');
  const fonts = [...css.matchAll(/url\(\.\.\/fonts\/([^)]*)\)/g)];
  assert.ok(fonts.length);
  for (const [,name] of fonts) {
    const bytes = fs.readFileSync(path.join(root,'assets/fonts',name));
    assert.equal(bytes.toString('ascii',0,4),'wOF2',name);
    assert.equal(bytes.readUInt32BE(8),bytes.length,name);
  }
});

test('a sharing QR can be generated locally for the public invitation', () => {
  const browser = {};
  vm.runInNewContext(fs.readFileSync(path.join(root,'assets/vendor/qrcode.js'),'utf8'), browser);
  const qr = browser.qrcode(0,'M');
  qr.addData('https://christmas.novelflow.top/?view=visitor&code=ABCD2345');
  qr.make();
  assert.ok(qr.getModuleCount() >= 21);
  assert.equal(qr.isDark(0,0), true);
});

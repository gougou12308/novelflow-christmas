'use strict';
// Regenerate the ten transparent tree bases from the live renderer.
// The UI and poster draw the selected topper at the same scale separately.
const {chromium} = require('playwright-core');
const {writeFile} = require('node:fs/promises');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const root = path.resolve(__dirname, '../../dist');
(async () => {
  const browser = await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({deviceScaleFactor:1});
    await page.goto(pathToFileURL(path.join(root,'assets/tree3d.js')).href);
    await page.addScriptTag({path:path.join(root,'assets/vendor/three.min.js')});
    await page.addScriptTag({path:path.join(root,'assets/tree3d.js')});
    const images = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      const tree = Tree3D.create({canvas, fixedW:360, fixedH:400, zoom:1.1,
        noLoop:true, preserveDrawingBuffer:true, look:{topper:null}, angle:0.25});
      if (!tree) throw Error('WebGL required');
      const result = {};
      for (const style of Object.keys(Tree3D.STYLES)) {
        tree.setStyle(style);
        tree.renderNow();
        result[style]=canvas.toDataURL('image/webp',0.9).split(',')[1];
      }
      tree.dispose();
      return result;
    });
    for (const [style,data] of Object.entries(images)) {
      const image=Buffer.from(data,'base64');
      if(image.length<5000) throw Error('Empty '+style);
      await writeFile(path.join(root,'assets/gen/preview-'+style+'.webp'),image);
    }
  } finally { await browser.close(); }
})();

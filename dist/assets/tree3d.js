/* Tree3D v2 —— 真 three.js 圣诞树。
   视觉对标 anystories：霜化针叶（枝根深、针尖带霜）+ 星芒粒子 + 顶部光柱 + 柔光礼物 + 地面/背景光晕。
   全部程序化生成，不使用任何对标站素材；WebGL 不可用时返回 null，页面回退到 2D 图。 */
(function () {
  'use strict';
  var TAU = Math.PI * 2;

  /* ---------- 工具 ---------- */
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function canvasTex(size, draw) { var c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; }
  function dotTex() { return canvasTex(64, function (x, s) { var g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }); }
  function glowTex() { return canvasTex(256, function (x, s) { var g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(.7, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, s, s); }); }
  /* ---------- 针叶枝：n 根交叉针叶（每根 2 个三角形），aTip：0 枝根 → 1 针尖 ---------- */
  function sprigGeometry(n) {
    var pos = [], tip = [], idx = [], rand = rng(77), i;
    for (i = 0; i < n; i++) {
      var t = Math.pow((i + .5) / n, .8);
      var az = i * 2.39996 + rand() * .55;
      var tilt = (60 - 28 * t + (rand() - .5) * 18) * Math.PI / 180;
      var len = (.5 - .22 * t) * (.78 + rand() * .5), hw = .062 + rand() * .024;
      var dx = Math.sin(tilt) * Math.cos(az), dy = Math.sin(tilt) * Math.sin(az), dz = Math.cos(tilt);
      var sx = -dy, sy = dx, sl = Math.hypot(sx, sy) || 1; sx /= sl; sy /= sl;          /* 面内宽度方向 */
      var ux = -dx * dz, uy = -dy * dz, uz = dx * dx + dy * dy, ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;   /* 垂直面宽度方向 */
      var droop = len * .17, b = pos.length / 3;
      pos.push(-sx * hw, -sy * hw, t, sx * hw, sy * hw, t, dx * len, dy * len - droop, t + dz * len); tip.push(0, 0, 1); idx.push(b, b + 1, b + 2);
      pos.push(-ux * hw, -uy * hw, t - uz * hw, ux * hw, uy * hw, t + uz * hw, dx * len, dy * len - droop, t + dz * len); tip.push(0, 0, 1); idx.push(b + 3, b + 4, b + 5);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  /* ---------- 各档配色（自有配色，霜量 frost 越大针尖越白） ---------- */
  var STYLES = {
    crystal:  { foliage: ['#103136', '#1A6554', '#35836A', '#63A365'], snow: '#CDE3D5', frost: .1,  light: '#fff1bf', halo: '#3ca37a', beam: '#fff0ba', spark: '#9df6bd', edge: '#a4ba88', paper: ['#e9f3ee', '#9fd0b6', '#f6e7c8', '#6fae8f'], ribbon: '#f3d79b', particles: 260 },
    cozy:     { foliage: ['#1c3d22', '#2b5e33', '#437f45', '#79b36a'], snow: '#f6efd9', frost: .07, light: '#ffd98a', halo: '#e08a3c', beam: '#ffe7b0', spark: '#ffd98a', edge: '#f0c48a', paper: ['#f7ead6', '#d9694f', '#f1c27a', '#8fb58a'], ribbon: '#f6e2b8', particles: 240 },
    snowy:    { foliage: ['#24475a', '#356a82', '#5d97ad', '#a9d4e3'], snow: '#ffffff', frost: .62, light: '#e6f7ff', halo: '#397ed3', beam: '#def6ff', spark: '#91d7ff', edge: '#8bb9e1', paper: ['#dbe9fb', '#8fb6e6', '#4f7fb8', '#c9dff6'], ribbon: '#e9b872', particles: 300 },
    aurora:   { foliage: ['#294D62', '#3A687B', '#6AA4B9', '#B2D8E4'], snow: '#E7F7FF', frost: .86, light: '#e2f7ff', halo: '#397ed3', beam: '#def6ff', spark: '#91d7ff', edge: '#8bb9e1', paper: ['#e4eefc', '#9db9e6', '#5b86bd', '#cfe0f7'], ribbon: '#f0bc86', particles: 320 },
    ruby:     { foliage: ['#113528', '#1B4A33', '#2C6B45', '#5E9B62'], snow: '#D0E3D0', frost: .12, light: '#ffd687', halo: '#b14568', beam: '#ffdca9', spark: '#ff94b8', edge: '#cb8e9c', paper: ['#fde3ea', '#f08aa5', '#c74449', '#f6c6d2'], ribbon: '#fff1d6', particles: 300 },
    golden:   { foliage: ['#596333', '#9D7828', '#CFA43E', '#EAC05D'], snow: '#FFDC88', frost: .2,  light: '#fff1bf', halo: '#cb7425', beam: '#ffe2a0', spark: '#ffc45d', edge: '#d5a76d', paper: ['#fff3d6', '#e8b85a', '#b9782a', '#f6dc9c'], ribbon: '#fff8e6', particles: 320 },
    cosmos:   { foliage: ['#094B44', '#12734B', '#11AE7A', '#59BA53'], snow: '#FFF2D9', frost: .22, light: '#fff0ad', halo: '#9b60c5', beam: '#f8dbff', spark: '#9ce7d9', edge: '#b7a1ce', paper: ['#f6e9ff', '#c79df0', '#8f6ad6', '#bfe9ff'], ribbon: '#ffffff', particles: 360 },
    inverted: { foliage: ['#294D62', '#3A687B', '#6AA4B9', '#B2D8E4'], snow: '#E7F7FF', frost: .9,  light: '#fff0bc', halo: '#5776ae', beam: '#ffe6b9', spark: '#bedfff', edge: '#f0bc86', paper: ['#e8f1ff', '#8fb0e0', '#4f78b8', '#f3e2cf'], ribbon: '#f0bc86', particles: 280 },
    puppy:    { foliage: ['#6b3f2a', '#9c6240', '#c98a5e', '#f0c39a'], snow: '#fff1e0', frost: .1,  light: '#ffedcf', halo: '#b65d94', beam: '#ffdfd6', spark: '#ffbbc4', edge: '#f5bed7', paper: ['#fff0f4', '#f3a9c2', '#c9729a', '#ffe2c9'], ribbon: '#ffffff', particles: 260 },
    prism:    { foliage: ['#0f4a4a', '#1a7a72', '#35b0a0', '#8ff0dc'], snow: '#eafff9', frost: .3,  light: '#c2fcf0', halo: '#189aa6', beam: '#c2fcf0', spark: '#c5a2ff', edge: '#83c5c8', paper: ['#e6fffb', '#7fe0d0', '#3aa6a0', '#cdb6ff'], ribbon: '#ffffff', particles: 380 }
  };

  // The ridges meet at a raised point on each face. The two faces share a
  // decagonal outline so the star has a silhouette at every viewing angle.
  function facetedStar() {
    var positions = [], colors = [], rim = [];
    for (var i=0; i<10; ++i) {
      var a=i*Math.PI/5, r=i%2 ? .153 : .34;
      rim.push([Math.sin(a)*r, Math.cos(a)*r, 0]);
    }
    for (var j=0; j<10; ++j) {
      var l=rim[j], r2=rim[(j+1)%10];
      positions.push(0,0,.122, ...r2, ...l, 0,0,-.122, ...l, ...r2);
      var gold=new THREE.Color(j%2 ? '#ffcd4a' : '#eb940c');
      for (var k=0;k<6;k++) colors.push(gold.r,gold.g,gold.b);
    }
    var geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geom.computeVertexNormals();
    return new THREE.Mesh(geom,new THREE.MeshStandardMaterial({
      vertexColors:true, metalness:.14, roughness:.42, emissive:0x613300
    }));
  }

  // Build a rounded, two-sided ornament from the silhouette of our own art.
  // Both surfaces meet at the outline, including holes like the wreath centre.
  function relief(image, depth) {
    var n=64, stride=n+1, size=stride*stride;
    var sample=document.createElement('canvas');
    sample.width=sample.height=stride;
    var ctx=sample.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0,stride,stride);
    var pixels=ctx.getImageData(0,0,stride,stride).data;
    var distance=new Float32Array(size);
    for(var i=0; i<size; i++) {
      if (i%stride && i%stride<n && i>=stride && i<size-stride && pixels[i*4+3]>92) {
        distance[i]=1+Math.min(distance[i-1],distance[i-stride]);
      }
    }
    for(var i=size-stride-1; i>=stride; --i) {
      if(distance[i]) distance[i]=Math.min(distance[i],1+distance[i+1],1+distance[i+stride]);
    }
    var pos=[], uv=[], indices=[];
    for(var face=0; face<2; face++) {
      for(var y=0; y<=n; y++) for(var x=0; x<=n; x++) {
        var j=y*stride+x, u=x/n, v=1-y/n;
        var f=Math.min(1,distance[j]/19);
        var z=depth*Math.sqrt(f*(2-f));
        pos.push((u-.5)*.74,(v-.5)*.74,face?-z:z);
        // At grazing angles transparent texels would cut holes through the rim.
        // Pull boundary UVs inside the artwork before closing the two faces.
        if (!distance[j]) {
          var best=0;
          for (var dy=-1;dy<=1;dy++) for(var dx=-1;dx<=1;dx++){
            var near=j+dy*stride+dx;
            if (pixels[4*near+3]>best && distance[near]) {
              best=pixels[4*near+3]; u=(x+dx)/n; v=1-(y+dy)/n;
            }
          }
        }
        uv.push(u,v);
        if(x===n || y===n || !(distance[j]+distance[j+1]+distance[j+stride]+distance[j+stride+1]))continue;
        var a=face*size+j,b=a+1,c=a+stride,d=c+1;
        if(face) indices.push(a,b,c,b,d,c);
        else indices.push(a,c,b,b,c,d);
      }
    }
    var g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }

  function create(opts) {
    var canvas = opts.canvas, renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserveDrawingBuffer }); } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.maxPixelRatio || 2));

    var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 120);
    var root = new THREE.Group(); scene.add(root);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x1a2a3a, .95));
    var key = new THREE.DirectionalLight(0xffffff, .82); key.position.set(3.5, 6.5, 6); scene.add(key);
    var rimL = new THREE.DirectionalLight(0xffffff, .5); rimL.position.set(-4, 4.5, -5); scene.add(rimL);
    var inner = new THREE.PointLight(0xffffff, .75, 7); inner.position.set(0, 2.7, 0); scene.add(inner);

    var dot = dotTex(), glow = glowTex(), loader = new THREE.TextureLoader();
    var eco = opts.economy ? .55 : 1;
    var geo = sprigGeometry(opts.economy ? 13 : 24);

    /* 针叶材质：枝根暗、针尖亮并按 aFrost 混入霜色；边缘加一圈柔光 */
    var uni = { uSnow: { value: new THREE.Color('#ffffff') }, uRim: { value: new THREE.Color('#ffffff') }, uLift: { value: .05 } };
    var sprigMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .86, metalness: 0, side: THREE.DoubleSide });
    sprigMat.onBeforeCompile = function (sh) {
      sh.uniforms.uSnow = uni.uSnow; sh.uniforms.uRim = uni.uRim; sh.uniforms.uLift = uni.uLift;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aTip;\nattribute float aFrost;\nuniform vec3 uSnow;\nvarying float vTip;')
        .replace('#include <color_vertex>', [
          'vColor = vec3(1.0);',
          '#ifdef USE_INSTANCING_COLOR',
          '  vec3 baseC = instanceColor.xyz * 0.5;',
          '  vec3 tipC = mix(instanceColor.xyz * 1.18, uSnow, clamp(aFrost * 1.2, 0.0, 1.0));',
          '  vColor = mix(baseC, tipC, aTip);',
          '#endif',
          'vTip = aTip;'
        ].join('\n'));
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uRim;\nuniform float uLift;\nvarying float vTip;')
        .replace('#include <emissivemap_fragment>', [
          '#include <emissivemap_fragment>',
          'float rimF = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 2.0);',
          'totalEmissiveRadiance += uRim * rimF * (0.12 + 0.55 * vTip) + vColor * uLift;'
        ].join('\n'));
    };

    /* 星芒粒子 */
    var spUni = { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uScale: { value: 100 }, uColor: { value: new THREE.Color('#ffffff') }, uAccent: { value: new THREE.Color('#ffffff') }, uOpacity: { value: .9 } };
    var sparkMat = new THREE.ShaderMaterial({
      uniforms: spUni,
      vertexShader: [
        'attribute float aPhase; attribute float aSize;',
        'uniform float uTime; uniform float uPixelRatio; uniform float uScale;',
        'varying float vTw; varying float vSp;',
        'void main(){',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
        '  gl_Position = projectionMatrix * mv;',
        '  float tw = 0.5 + 0.5 * sin(uTime * (0.8 + aPhase * 1.9) + aPhase * 43.0);',
        '  float sp = step(0.7, fract(aPhase * 0.713 + uTime * 0.045));',
        '  vTw = tw; vSp = sp;',
        '  gl_PointSize = uPixelRatio * uScale * aSize * (0.55 + 0.45 * tw + sp * 0.75);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uColor; uniform vec3 uAccent; uniform float uOpacity;',
        'varying float vTw; varying float vSp;',
        'void main(){',
        '  vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length(p);',
        '  float core = smoothstep(0.26, 0.0, r);',
        '  float glow = pow(max(0.0, 1.0 - r), 3.0) * 0.6;',
        '  float ray = max(0.0, 1.0 - abs(p.x) * 16.0) * max(0.0, 1.0 - abs(p.y) * 1.15) + max(0.0, 1.0 - abs(p.y) * 16.0) * max(0.0, 1.0 - abs(p.x) * 1.15);',
        '  float star = ray * (0.22 + 0.78 * vSp);',
        '  float a = (core + glow + star * 0.9) * (0.3 + 0.7 * vTw) * uOpacity;',
        '  vec3 c = mix(uColor, uAccent, vSp);',
        '  gl_FragColor = vec4(c, a);',
        '}'
      ].join('\n'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });

    /* 雪 */
    var SN = opts.economy ? 120 : 220, sp = new Float32Array(SN * 3), sv = new Float32Array(SN);
    for (var i = 0; i < SN; i++) { sp[i * 3] = (Math.random() - .5) * 11; sp[i * 3 + 1] = Math.random() * 8; sp[i * 3 + 2] = (Math.random() - .5) * 9; sv[i] = .22 + Math.random() * .45; }
    var snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    var snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ size: .085, map: dot, transparent: true, depthWrite: false, opacity: .55, color: 0xffffff }));
    if (!opts.noLoop) scene.add(snow);

    var tree = null, ornaments = [], tips = [], lights = [], style = null, angle = opts.angle || 0, vel = 0, dragging = false, lastX = 0, raf = 0, w = 1, h = 1, dead = false;
    var curOrns = Array.isArray(opts.ornaments) ? opts.ornaments.slice() : [];
    var curStyle = opts.style || 'crystal', curLook = opts.look || {}, canDrag = opts.draggable !== false, autoRot = opts.autoRotate !== false;
    var Y0 = .58, SPAN = 3.92, TIERS = 17;
    var radius = function (yy) { return .16 + 1.62 * Math.pow(Math.max(0, 1 - (yy - Y0) / SPAN), .92); };

    function clearTree() {
      if (!tree) return;
      root.remove(tree);
      tree.traverse(function (o) {
        if (o.isInstancedMesh && o.dispose) o.dispose();
        if (o.material && o.material.map && o.userData.ownTex) { o.material.map.dispose(); o.material.dispose(); }
        if (o.userData.ownMaterial) {
          o.userData.disposed=true;
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
        if (o.geometry && (o.userData.ownGeo || o.geometry.userData.ownGeo)) o.geometry.dispose();
      });
      tree = null; ornaments = []; tips = []; lights = [];
    }

    function giftBox(paper, ribbon, s) {
      var g = new THREE.Group(), h = s * .72;
      var pm = new THREE.MeshStandardMaterial({ color: paper, roughness: .55, metalness: .05 });
      var rm = new THREE.MeshStandardMaterial({ color: ribbon, roughness: .38, metalness: .18 });
      var body = new THREE.Mesh(new THREE.BoxGeometry(s, h, s), pm); body.position.y = h / 2; g.add(body);
      var lid = new THREE.Mesh(new THREE.BoxGeometry(s * 1.07, s * .17, s * 1.07), pm); lid.position.y = h + s * .07; g.add(lid);
      var r1 = new THREE.Mesh(new THREE.BoxGeometry(s * .2, h + s * .18, s * 1.09), rm); r1.position.y = (h + s * .17) / 2; g.add(r1);
      var r2 = new THREE.Mesh(new THREE.BoxGeometry(s * 1.09, h + s * .18, s * .2), rm); r2.position.y = (h + s * .17) / 2; g.add(r2);
      for (var k = -1; k <= 1; k += 2) {
        var loop = new THREE.Mesh(new THREE.TorusGeometry(s * .15, s * .045, 8, 18), rm);
        loop.position.set(k * s * .16, h + s * .25, 0); loop.rotation.set(Math.PI / 2 - .55, 0, k * .6); g.add(loop);
      }
      var knot = new THREE.Mesh(new THREE.SphereGeometry(s * .075, 10, 8), rm); knot.position.set(0, h + s * .2, 0); g.add(knot);
      var sh = new THREE.Mesh(new THREE.CircleGeometry(s * 1.05, 24), new THREE.MeshBasicMaterial({ map: glow, color: 0x000000, transparent: true, opacity: .38, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.y = .012; g.add(sh);
      return g;
    }

    function build(styleId, look) {
      clearTree();
      curStyle = styleId || curStyle; curLook = look || curLook || {};
      style = STYLES[curStyle] || STYLES.crystal;
      var rand = rng(opts.seed || 20261225), t = new THREE.Group();
      var fol = style.foliage.map(function (c) { return new THREE.Color(c); }), snowC = new THREE.Color(style.snow);
      var sprigs = [], k, y, v, br, G, V, z, len, a2;

      /* 树脚：柔和接触阴影 + 短树干 */
      var shade = new THREE.Mesh(new THREE.CircleGeometry(2.4, 36), new THREE.MeshBasicMaterial({ map: glow, color: 0x000000, transparent: true, opacity: .45, depthWrite: false }));
      shade.rotation.x = -Math.PI / 2; shade.position.y = .006; t.add(shade);
      var trunk = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, .5, 14), new THREE.MeshStandardMaterial({ color: 0x3d2718, roughness: .9 }));
      trunk.position.y = .27; t.add(trunk);
      /* 实心树芯：挡住镂空 */
      var core = new THREE.Mesh(new THREE.ConeGeometry(radius(Y0) * .66, SPAN * .98, 28, 1, true), new THREE.MeshBasicMaterial({ color: fol[1].clone().multiplyScalar(.62) }));
      core.position.y = Y0 + SPAN * .49; t.add(core);

      for (var ti = 0; ti < TIERS; ti++) {
        y = Y0 + ti * (SPAN / (TIERS - 1));
        var M = radius(y); v = Math.round((10 + Math.floor(M * 7.4)) * eco);
        for (br = 0; br < v; br++) {
          var ang = ti * 2.39996 + (br / v) * TAU + (rand() - .5) * .2;
          var A = M * (.84 + rand() * .2), N = y + (rand() - .5) * .28 + Math.sin(ang * 3 + ti) * .06, D = .1 + rand() * .2;
          if (ti===TIERS-1 && curLook.topper!==null) {
            N=Math.min(N,4.46); D=Math.min(D,.145);
          }
          var I = function (g) { return new THREE.Vector3(Math.cos(ang) * A * g, N + g * g * D - Math.sin(g * Math.PI) * .11, Math.sin(ang) * A * g); };
          var col = fol[Math.floor(rand() * fol.length)].clone().offsetHSL((rand() - .5) * .03, 0, (rand() - .5) * .05);
          var fr = Math.min(1, style.frost * (.55 + rand() * .9));
          sprigs.push({ base: I(.04), tip: I(.94), width: A * .22 + .11, depth: .14 + A * .07, color: col, frost: fr * .85 });
          for (G = 1; G <= 6; G++) {
            z = G / 7; var K = I(z);
            for (V = -1; V <= 1; V += 2) {
              len = A * (.26 + rand() * .16) * (1 - z * .5) + .07;
              a2 = ang + V * (.46 + rand() * .35);
              sprigs.push({ base: K, tip: K.clone().add(new THREE.Vector3(Math.cos(a2) * len, -len * (.03 + len * .3) * (1 - z * .5), Math.sin(a2) * len)), width: .3 * len, depth: len * .3, color: col, frost: Math.min(1, fr * (.7 + z * .7)) });
            }
          }
          tips.push(I(.97));
        }
      }
      var g2 = geo.clone(); g2.userData.ownGeo = true;
      var frostArr = new Float32Array(sprigs.length);
      var mesh = new THREE.InstancedMesh(g2, sprigMat, sprigs.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), d = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), p = new THREE.Vector3();
      for (k = 0; k < sprigs.length; k++) {
        var s2 = sprigs[k]; d.subVectors(s2.tip, s2.base); var L = d.length() || 1e-3; q.setFromUnitVectors(Z, d.normalize());
        p.copy(s2.base); s.set(s2.width, s2.depth, L); m4.compose(p, q, s); mesh.setMatrixAt(k, m4); mesh.setColorAt(k, s2.color); frostArr[k] = s2.frost;
      }
      g2.setAttribute('aFrost', new THREE.InstancedBufferAttribute(frostArr, 1));
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; mesh.frustumCulled = false;
      t.add(mesh);

      // A mesh in the tree's frame rotates with both the drag and idle spin.
      if (curLook.topper !== null) {
        var asset=curLook.topper || 'orn-star', cap;
        if (asset==='orn-star') cap=facetedStar();
        else {
          var tex=loader.load('assets/gen/'+asset+'.webp',function (map) {
            if (dead || cap.userData.disposed) return;
            // A file:// preview may disallow reading pixels. Keep a rotating
            // textured plane in that case, never an always-facing sprite.
            try {
              var depth=asset==='orn-bauble' ? .225 : asset==='orn-snowflake' ? .068 : .14;
              var g=relief(map.image,depth);
              cap.geometry.dispose(); cap.geometry=g;
              cap.material.alphaTest=0; cap.material.side=THREE.FrontSide; cap.material.needsUpdate=true;
            } catch (error) { if(error.name!=='SecurityError') throw error; }
          });
          tex.encoding=THREE.sRGBEncoding;
          cap=new THREE.Mesh(new THREE.PlaneGeometry(.74,.74),new THREE.MeshLambertMaterial({
            map:tex, side:THREE.DoubleSide, alphaTest:.2, emissive:0x090704
          }));
        }
        if (asset==='orn-star') {
          var stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.039,.23,10),
            new THREE.MeshStandardMaterial({color:0xdf9d2b,roughness:.45}));
          stem.position.y=4.615; stem.userData.ownGeo=true; stem.userData.ownMaterial=true;
          t.add(stem);
        }
        cap.name='tree-topper';
        cap.position.set(0,4.86,0);
        cap.userData.ownMaterial=true; cap.userData.ownGeo=true;
        t.add(cap);
      }

      /* 星芒粒子：贴着树表 + 少量飘在外圈 */
      var NS = Math.round((style.particles || 280) * eco), sPos = new Float32Array(NS * 3), sPh = new Float32Array(NS), sSz = new Float32Array(NS);
      for (k = 0; k < NS; k++) {
        var far = rand() < .22, yy = Y0 - .2 + rand() * (SPAN + .18), rr = radius(Math.min(yy, Y0 + SPAN)) * (far ? 1.25 + rand() * .75 : .72 + rand() * .5), aa = rand() * TAU;
        sPos[k * 3] = Math.cos(aa) * rr; sPos[k * 3 + 1] = yy; sPos[k * 3 + 2] = Math.sin(aa) * rr;
        sPh[k] = rand(); sSz[k] = (far ? .16 : .1) + rand() * rand() * .42;
      }
      var sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); sGeo.setAttribute('aPhase', new THREE.BufferAttribute(sPh, 1)); sGeo.setAttribute('aSize', new THREE.BufferAttribute(sSz, 1));
      sGeo.userData.ownGeo = true;
      var sparks = new THREE.Points(sGeo, sparkMat); sparks.frustumCulled = false; t.add(sparks);

      /* 灯光（可换）：彩灯 + 螺旋灯串；null = 关灯 */
      var lk = curLook.lights === undefined ? { color: style.light } : curLook.lights;
      if (lk) {
        var lc = lk.candy ? null : new THREE.Color(lk.color || style.light), NL = Math.round(120 * eco), NG = Math.round(150 * eco);
        for (var g = 0; g < 3; g++) {
          var cnt = Math.round(NL / 3) + Math.round(NG / 3), lp = new Float32Array(cnt * 3), lcol = new Float32Array(cnt * 3), n = 0;
          for (k = 0; k < NL / 3; k++) {
            var y2 = Y0 + rand() * SPAN, r2 = radius(y2) * (.95 + rand() * .1), a3 = rand() * TAU;
            lp[n * 3] = Math.cos(a3) * r2; lp[n * 3 + 1] = y2; lp[n * 3 + 2] = Math.sin(a3) * r2;
            var c2 = lc ? lc.clone().offsetHSL(0, 0, (rand() - .5) * .12) : new THREE.Color().setHSL(rand(), .78, .62);
            lcol[n * 3] = c2.r; lcol[n * 3 + 1] = c2.g; lcol[n * 3 + 2] = c2.b; n++;
          }
          for (k = 0; k < NG / 3; k++) {
            var u = (k * 3 + g) / NG, gy = Y0 + .12 + u * SPAN * .93, gr = radius(gy) * 1.035, ga = u * TAU * 2.6 + g * .35;
            lp[n * 3] = Math.cos(ga) * gr; lp[n * 3 + 1] = gy; lp[n * 3 + 2] = Math.sin(ga) * gr;
            var c3 = lc ? lc.clone().offsetHSL(0, 0, (rand() - .5) * .1) : new THREE.Color().setHSL(rand(), .78, .64);
            lcol[n * 3] = c3.r; lcol[n * 3 + 1] = c3.g; lcol[n * 3 + 2] = c3.b; n++;
          }
          var lg = new THREE.BufferGeometry(); lg.userData.ownGeo = true;
          lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lg.setAttribute('color', new THREE.BufferAttribute(lcol, 3));
          var pts = new THREE.Points(lg, new THREE.PointsMaterial({ size: .125, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true }));
          t.add(pts); lights.push(pts);
        }
      }

      /* 彩带（可换）：沿树身盘旋的丝带；null / 未设置 = 不加 */
      var rk = curLook.ribbon;
      if (rk && rk.color) {
        var Rib = function () { this.arcLengthDivisions = 200; }; Rib.prototype = Object.create(THREE.Curve.prototype);
        Rib.prototype.getPointAt = function (u, target) { return this.getPoint(u, target); };
        Rib.prototype.getTangentAt = function (u, target) { return this.getTangent(u, target); };
        Rib.prototype.getPoint = function (u, target) { var yy2 = Y0 + .2 + u * SPAN * .86, rr2 = radius(yy2) * 1.045, aa2 = u * TAU * 3.2 + .6; return (target || new THREE.Vector3()).set(Math.cos(aa2) * rr2, yy2, Math.sin(aa2) * rr2); };
        var rc2 = new THREE.Color(rk.color);
        var tube = new THREE.Mesh(new THREE.TubeGeometry(new Rib(), 240, .036, 6, false), new THREE.MeshStandardMaterial({ color: rc2, metalness: .6, roughness: .32, emissive: rc2.clone().multiplyScalar(.24) }));
        tube.userData.ownGeo = true; t.add(tube);
      }

      /* 树下礼物（可换配色）：盒盖 + 丝带 + 蝴蝶结 + 接触阴影 */
      var gk = curLook.gifts || { paper: style.paper, ribbon: style.ribbon }, paper = gk.paper || style.paper, ribbon = gk.ribbon || style.ribbon || '#ffffff';
      for (k = 0; k < 4; k++) {
        var sz = .52 + rand() * .26, ga2 = k * 1.62 + .5 + (rand() - .5) * .4, gr2 = 1.22 + rand() * .55;
        var gb = giftBox(paper[k % paper.length], ribbon, sz);
        gb.position.set(Math.cos(ga2) * gr2, .04, Math.sin(ga2) * gr2); gb.rotation.y = rand() * TAU; t.add(gb);
      }

      uni.uSnow.value.set(style.snow); uni.uRim.value.set(style.edge || '#ffffff');
      rimL.color.set(style.edge || '#ffffff'); inner.color.set(style.light);
      spUni.uColor.value.set(style.spark); spUni.uAccent.value.set(style.light);
      tree = t; root.add(t);
      setOrnaments(curOrns);
    }

    function setOrnaments(list) {
      curOrns = Array.isArray(list) ? list.slice() : [];
      ornaments.forEach(function (o) {
        if (tree) tree.remove(o.sprite);
        o.sprite.material.map.dispose();
        o.sprite.material.dispose();
      });
      ornaments = [];
      if (!tree) return;
      var sorted = tips.slice().sort(function (a, b) { return a.y - b.y; }), n = curOrns.length;
      curOrns.forEach(function (it, i) {
        var idx = Math.min(sorted.length - 1, Math.floor((i + .5) / Math.max(1, n) * sorted.length * .86 + sorted.length * .07));
        var tp = sorted[idx].clone(); tp.x *= 1.05; tp.z *= 1.05; tp.y -= .05;
        var sp3 = new THREE.Sprite(new THREE.SpriteMaterial({ map: loader.load('assets/gen/' + it.orn + '.webp'), transparent: true, depthWrite: false }));
        sp3.position.copy(tp); sp3.scale.set(.44, .44, 1); sp3.userData.ownTex = true; tree.add(sp3);
        ornaments.push({ id: it.id, sprite: sp3 });
      });
    }

    function resize() {
      w = canvas.clientWidth || opts.fixedW || 1; h = canvas.clientHeight || opts.fixedH || 1;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      var tanH = Math.tan(camera.fov * Math.PI / 360), zm = opts.zoom || 1, needH = 6.4 / zm, needW = 4.5 / zm;
      var dist = Math.max(needH / (2 * tanH), needW / (2 * tanH * camera.aspect));
      camera.position.set(0, 2.75, dist); camera.lookAt(0, 2.7, 0); camera.updateProjectionMatrix();
      spUni.uPixelRatio.value = renderer.getPixelRatio(); spUni.uScale.value = h / (2 * dist * tanH);
    }

    var v = new THREE.Vector3();
    function project() {
      var out = [];
      for (var i = 0; i < ornaments.length; i++) {
        var o = ornaments[i]; o.sprite.getWorldPosition(v);
        var front = v.z > -.15; v.project(camera);
        out.push({ id: o.id, x: (v.x * .5 + .5) * w, y: (-v.y * .5 + .5) * h, visible: front, s: front ? .82 + Math.min(.3, Math.max(0, v.z) * .12) : .6 });
      }
      return out;
    }

    var last = performance.now();
    function frame(now) {
      if (dead) return;
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!dragging) { angle += ((autoRot ? .22 : 0) + vel) * dt; vel *= Math.pow(.05, dt); }
      root.rotation.y = angle; canvas.dataset.angle = angle.toFixed(3);
      spUni.uTime.value = now / 1000;
      for (var i = 0; i < lights.length; i++) lights[i].material.opacity = .4 + .5 * Math.abs(Math.sin(now / 520 + i * 2.1));
      var a = snowGeo.attributes.position.array;
      for (i = 0; i < SN; i++) { a[i * 3 + 1] -= sv[i] * dt; if (a[i * 3 + 1] < -.2) { a[i * 3 + 1] = 8; a[i * 3] = (Math.random() - .5) * 11; } }
      snowGeo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
      if (opts.onFrame) opts.onFrame(project());
      raf = requestAnimationFrame(frame);
    }

    /* 拖拽 / 滑动旋转（带惯性） */
    function down(e) { if (!canDrag) return; dragging = true; lastX = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch (err) {} }
    function move(e) { if (!dragging) return; var dx = e.clientX - lastX; lastX = e.clientX; angle += dx * .0085; vel = Math.max(-7, Math.min(7, dx * .0085 / .016)); }
    function up(e) { dragging = false; try { canvas.releasePointerCapture(e.pointerId); } catch (err) {} }
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.style.touchAction = 'pan-y';

    build(opts.style || 'crystal', opts.look); resize(); if (!opts.noLoop) raf = requestAnimationFrame(frame);
    var ro = window.ResizeObserver ? new ResizeObserver(resize) : null; if (ro) ro.observe(canvas);

    return {
      setStyle: function (id) { build(id, curLook); },
      setLook: function (look) { build(curStyle, look); },
      setRotate: function (o) { if ('auto' in o) autoRot = !!o.auto; if ('drag' in o) canDrag = !!o.drag; },
      renderNow: function () { spUni.uTime.value = opts.staticTime || 1.7; root.rotation.y = angle; renderer.render(scene, camera); },
      setOrnaments: setOrnaments,
      resize: resize,
      setAngle: function (a) { angle = a; },
      getAngle: function () { return angle; },
      dispose: function () { dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); clearTree(); renderer.dispose(); }
    };
  }

  window.Tree3D = { create: create, STYLES: STYLES };
})();

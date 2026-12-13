import THREE from './three.min.js';
// Shared by the four studies. All lengths are in arbitrary scene units.
export function assembly(scene, seed) {
  const T = THREE;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const tau = 2 * Math.PI;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const obj = new T.Group();
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const root = group(scene);
  const pieces = [], trails = [];
  // Only named parts map to the case's material list. An unlabelled layer
  // (e.g. a backdrop, fixture or moss) can move without inheriting provenance.
  function part(id, at, travel, start = 0, end = 1) {
    const obj = group(root);
    obj.position.copy(at);
    obj.userData.id = id;
    pieces.push({obj, at, travel, start, end});
    return obj;
  }
  const guideMat = new T.LineDashedMaterial({
    color:0x758399, dashSize:.06, gapSize:.065, transparent:true, depthWrite:false
  });
  function guide(a, b, world, other = world) {
    const line = new T.Line(new T.BufferGeometry().setFromPoints([world,other]), guideMat);
    line.computeLineDistances();
    line.frustumCulled = false;
    root.add(line);
    const from = a.worldToLocal(world.clone());
    const to = b.worldToLocal(other.clone());
    const p = V(), q = V();
    trails.push(t => {
      line.visible = t > .08;
      if (!line.visible) return;
      root.worldToLocal(a.localToWorld(p.copy(from)));
      root.worldToLocal(b.localToWorld(q.copy(to)));
      const {position, lineDistance} = line.geometry.attributes;
      position.setXYZ(0, p.x, p.y, p.z);
      position.setXYZ(1, q.x, q.y, q.z);
      lineDistance.setX(1, p.distanceTo(q));
      position.needsUpdate = lineDistance.needsUpdate = true;
    });
  }
  function spread(t, positionLayers) {
    for (const {obj, at, travel, start, end} of pieces) {
      obj.position.copy(at).addScaledVector(travel, T.MathUtils.clamp((t-start)/(end-start),0,1));
    }
    positionLayers?.();
    guideMat.opacity = Math.min(.6, Math.max(0,t-.08)*1.4);
    for (const update of trails) update(t);
  }
  function paint(width, height, draw, repeatX = 1, repeatY = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'),width,height);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    map.anisotropy = 4;
    return map;
  }
  const texture = (size, draw, x, y) => paint(size, size, draw, x, y);
  const metal = (color, metalness = .06, roughness = .62, options) =>
    new T.MeshStandardMaterial({color, metalness, roughness, ...options});
  function add(parent, geometry, material, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function lathe(parent, profile, material, segments = 80) {
    return add(parent,new T.LatheGeometry(profile.map(([r,y]) => new T.Vector2(r,y)),segments),material);
  }
  function disk(parent, material, radius, height, y, x = 0, z = 0, segments = 48) {
    return add(parent,new T.CylinderGeometry(radius,radius,height,segments),material,x,y,z);
  }
  function ring(parent, material, radius, thickness, y, segments = 80) {
    const mesh = add(parent,new T.TorusGeometry(radius,thickness,10,segments),material,0,y);
    mesh.rotation.x = Math.PI / 2;
    return mesh;
  }
  function block(parent, material, size, at, bevel = .016, segments = 2) {
    const box = bevel ? new T.RoundedBoxGeometry(...size,segments,bevel) : new T.BoxGeometry(...size);
    return add(parent,box,material,...at);
  }
  function tube(parent, material, points, radius, segments = 24, sides = 8) {
    return add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),segments,radius,sides),material);
  }
  function instances(parent, geometry, material, count, place) {
    const obj = new T.InstancedMesh(geometry,material,count);
    const pivot = new T.Object3D();
    for (let i=0; i<count; i++) {
      place(pivot,i);
      pivot.updateMatrix();
      obj.setMatrixAt(i,pivot.matrix);
    }
    parent.add(obj);
    return obj;
  }
  function fabricGeometry(cols, rows, surface) {
    const vertices = [], uv = [], indices = [];
    for (let j=0; j<=rows; j++) for (let i=0; i<=cols; i++) {
      const u = i/cols, v = j/rows;
      const p = surface(u,v);
      vertices.push(p.x,p.y,p.z);
      uv.push(u,v);
      if (j<rows && i<cols) {
        const a = j*(cols+1)+i, b = a+cols+1;
        indices.push(a,a+1,b,b,a+1,b+1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }
  const shade = texture(128,(ctx,size) => {
    const gradient = ctx.createRadialGradient(64,64,0,64,64,64);
    for (const [pos,alpha] of [[0,1],[.42,.82],[.62,.44],[.8,.12],[1,0]]) {
      gradient.addColorStop(pos,'rgba(255,255,255,'+alpha+')');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,size,size);
  });
  function shadow(parent, w, d, opacity, x = 0, y = .002, z = 0) {
    const obj = add(parent,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
      color:0x252c3b, map:shade, transparent:true, opacity, depthWrite:false
    }),x,y,z);
    obj.rotation.x = -Math.PI/2;
    obj.userData.shadow = true;
    return obj;
  }
  function glow(parent, at, w, h, color) {
    const obj = new T.Sprite(new T.SpriteMaterial({
      map:shade, transparent:true, depthWrite:false, color, blending:T.AdditiveBlending
    }));
    obj.scale.set(w,h,1);
    obj.position.copy(at);
    parent.add(obj);
    return obj;
  }
  function wood(color = '#b2825c') {
    const grain = paint(1024,384,(ctx,w,h) => {
      ctx.fillStyle = color;
      ctx.fillRect(0,0,w,h);
      for (let i=0; i<5500; i++) {
        const y = random()*h, x = random()*w*1.35-.35*w, len = 5 + random()**3*450;
        ctx.beginPath();
        for (let s=x; s<=x+len; s+=5) {
          const t = y+5*Math.sin(s*.014+y*.045)+.7*Math.cos(s*.067+y*.023)
            + 22*Math.tanh((y-182)/10)*Math.exp(-(((s-617)/91)**2+((y-182)/72)**2));
          ctx.lineTo(s,t+random()*.6);
        }
        ctx.strokeStyle = random()<.64 ? '#361806' : '#ffecd0';
        ctx.globalAlpha = .055+random()**3*.49;
        ctx.lineWidth = .25+random()**4*2.4;
        ctx.stroke();
      }
      for (let i=0; i<20; i++) {
        ctx.beginPath();
        ctx.ellipse(617,182,3.4*i+2,1.15*i+2,.04,0,tau);
        ctx.globalAlpha = .34*random();
        ctx.strokeStyle = '#482100';
        ctx.stroke();
      }
    });
    return metal(0xffffff,0,.71,{map:grain,bumpMap:grain,bumpScale:.011});
  }
  return {T,V,tau,random,root,group,part,guide,spread,metal,texture,paint,add,lathe,disk,ring,
    block,tube,instances,fabricGeometry,shade,shadow,glow,wood};
}

// A thin, reflective shell. Vary alpha at grazing angles so the contents stay
// readable even when looking through both faces. No opaque refraction pass.
export function displayGlass(opacity = .08, color = 0x9ebcc1) {
  const glass = new THREE.MeshStandardMaterial({
    color, roughness:.12, metalness:.24, opacity, transparent:true, depthWrite:false,
    side:THREE.DoubleSide
  });
  glass.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      float edge = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
      float glare = smoothstep(.91, 1.9, dot(outgoingLight,vec3(.299,.587,.114)));
      diffuseColor.a = min(.86, diffuseColor.a + .58*edge + .36*glare);
      #include <opaque_fragment>
    `);
  };
  return glass;
}

// A default lathe projects one row of texels over the entire top disk. Map flat
// faces in XZ, walls by arc length and height, with separate UVs at the rim.
export function materialUV(mesh, radius, tileWidth, tileHeight) {
  const geo = mesh.geometry.toNonIndexed();
  const {position:p,uv} = geo.attributes;
  for (let i=0; i<p.count; i+=3) {
    let r0 = Infinity, r1 = 0, y0 = Infinity, y1 = -Infinity;
    for (let j=i; j<i+3; j++) {
      const r = Math.hypot(p.getX(j),p.getZ(j)), y = p.getY(j);
      r0 = Math.min(r0,r);
      r1 = Math.max(r1,r);
      y0 = Math.min(y0,y);
      y1 = Math.max(y1,y);
    }
    for (let j=i; j<i+3; j++) {
      if (r1-r0>y1-y0) uv.setXY(j,.5+p.getX(j)/tileWidth,.5+p.getZ(j)/tileHeight);
      else uv.setXY(j,uv.getX(j)*2*Math.PI*radius/tileWidth,.3+p.getY(j)/tileHeight);
    }
  }
  mesh.geometry.dispose();
  mesh.geometry = geo;
  mesh.rotation.y = Math.PI;
}

import {assembly, materialUV} from './parts.js';
// A visual reconstruction of the Murmur concept. Positions are in model units.
export default function makeMurmur(scene, source) {
  const {T,V,tau,root,part,guide,spread:moveParts,random,texture,metal,add,lathe,disk,ring,
    block,instances,shadow,shade} = assembly(scene,128);
  const {shell, paper, tilt, drop, dial} = source.options;
  const light = source.options.light==='#ffdf82'?undefined:source.options.light;
  const [ear,band,dialPart,weight,led,driver,pleats] = source.mats;
  const hasDial = Boolean(dialPart);
  const offsetY = -drop / 56;
  const stoneMap = texture(768, (ctx, size) => {
    ctx.fillStyle = '#bcb6ac';
    ctx.fillRect(0, 0, size, size);
    const chips = ['#66645f','#e7e1d6','#403e3c','#a09a8c','#d8cab7','#908578','#faf5e9'];
    for (let i = 0; i < 29500; i++) {
      const x = random() * size, y = random() * size;
      const r = .5 + 9 * random() ** 7;
      ctx.fillStyle = chips[Math.floor(random() * chips.length)];
      ctx.globalAlpha = .2 + random() * .75;
      ctx.beginPath();
      for (let j = 0; j < 6; j++) {
        const angle = tau * j / 6;
        ctx.lineTo(x + r * Math.cos(angle) * (.5 + random()), y + r * Math.sin(angle) * (.4 + random() * .7));
      }
      ctx.closePath();
      ctx.fill();
    }
  });
  const brushed = texture(512, (ctx, size) => {
    ctx.fillStyle = '#c8c5bf';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 12000; i++) {
      ctx.fillStyle = random() < .5 ? '#222732' : '#ffffff';
      ctx.globalAlpha = random() ** 3 * .32;
      ctx.fillRect(random() * size, random() * size, 1 + random() * 100, .4 + random());
    }
  }, 2, 1);
  const braid = texture(128, (ctx, size) => {
    ctx.fillStyle = '#1e1e22';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 8) {
      for (let x = -16; x <= size; x += 16) {
        const offset = y % 16 ? 8 : 0;
        ctx.beginPath();
        ctx.moveTo(x + offset, y);
        ctx.lineTo(x + offset + 9, y + (offset ? -7 : 7));
        ctx.strokeStyle = '#696967';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
  }, 24, 1);
  const stone = metal(0xffffff, .03, .92, {map:stoneMap, bumpMap:stoneMap, bumpScale:.014});
  const steel = metal(0xfdfaf6, .91, .33, {map:brushed, bumpMap:brushed, bumpScale:.002});
  const satin = metal(0xb8b6b2, .96, .22);
  const black = metal(0x282a2f, .7, .39, {bumpMap:brushed, bumpScale:.0015});
  // An enamel finish belongs only on the lampshade, not on the board or hinges.
  const color = shell && shell !== '#454743' ? shell : null;
  const paint = color ? metal(color,.26,.4,{bumpMap:brushed,bumpScale:.0015}) : black;
  const rubber = metal(0x15161a, .08, .81);
  const gold = metal(0xe2ad59, .8, .34);
  const woven = metal(0xe2e0da, .15, .62, {map:braid, bumpMap:braid, bumpScale:.01});
  const rimLight = metal(light ?? 0x2457da, .18, .26, {emissive:light ?? 0x2367ff});
  const glass = metal(0xfff7e8, .03, .42, {emissive:light ?? 0xffc67c});
  const diode = metal(0xffdfa2, .18, .32, {emissive:light ?? 0xffc470});
  const circuit = metal(0x17564d, .35, .48);
  const porcelain = metal(0xece8da, .18, .35);
  function array(parent, geometry, material, count, radius, y, offset = 0) {
    instances(parent,geometry,material,count,(pivot,i) => {
      const a = tau * i / count + offset;
      pivot.position.set(Math.sin(a) * radius, y, Math.cos(a) * radius);
      pivot.rotation.y = a;
    });
  }
  function bolt(parent, x, y, z, angle = 0) {
    const point = new T.Group();
    point.position.set(x, y, z);
    point.rotation.x = angle;
    parent.add(point);
    disk(point, rubber, .084, .017, 0);
    disk(point, satin, .065, .023, .012);
    add(point, new T.CylinderGeometry(.036,.036,.006,6), rubber, 0,.025);
  }
  function cable(parent, points, radius) {
    const curve = new T.CatmullRomCurve3(points);
    add(parent, new T.TubeGeometry(curve, 130, radius, 12), woven);
  }

  const base = part('base', V(0,0,0), V(0,-1.08,0),.06,.85);
  const foot = lathe(base, [[0,.045],[1.61,.045],[1.68,.07],[1.72,.12],[1.72,.58],[1.71,.62],
    [1.66,.655],[1.6,.66],[.68,.66],[.64,.655],[.60,.61],[.60,.53],[.55,.51],[0,.51]], stone);
  materialUV(foot,1.72,4.74,4.74);
  disk(base, rubber, 1.54,.05,.03);
  disk(base, black,.19,.03,.517);
  for (const angle of [0,2.094,4.189]) bolt(base, Math.sin(angle)*.89,.656,Math.cos(angle)*.89);
  cable(base,[V(1.4,.22,-.49),V(1.91,.12,-.59),V(2.47,.065,-.99),V(2.67,.066,-1.58),V(2.9,.066,-1.94)],.052);
  const plug = block(base,rubber,[.16,.134,.31],[2.95,.07,-2.01],.04);
  plug.rotation.y = -.61;

  const lower = part('cups', V(0,.66,0), V(0,0,0));
  ring(lower,rubber,1.13,.104,.102);
  lathe(lower, [[0,.1],[1.13,.1],[1.19,.13],[1.19,.19],[1.15,.2],
    [1.13,.23],[1.12,.47],[1.09,.52],[.85,.62],[.76,.64],[.7,.64],[.686,.61],
    [.686,.38],[.658,.36],[0,.36]], black);
  ring(lower, satin, .733, .012, .641);
  lathe(lower, [[.696,.61],[.696,.65],[.68,.664],[.53,.664],[.516,.65],[.516,.625],[.696,.61]], black);
  ring(lower, rubber, 1.158, .018, .216);
  disk(lower,rubber,.65,.026,.383);
  ring(lower,steel,.514,.014,.409);
  for (const side of [-1,1]) bolt(lower,side*.55,.404,0);

  const board = part('driver', V(0,1.095,0), V(0,1.06,0),.21,1);
  board.scale.set(.79,1,.79);
  disk(board, circuit,.634,.055,0);
  ring(board, gold, .604, .009,.029);
  array(board, new T.BoxGeometry(.064,.014,.052),gold,24,.557,.03);
  array(board, new T.BoxGeometry(.125,.075,.15),black,7,.45,.065);
  array(board, new T.BoxGeometry(.06,.04,.097),porcelain,7,.45,.051,.36);
  disk(board, steel,.27,.096,.078);
  disk(board, gold,.168,.078,.148);
  if (hasDial) disk(board, satin,.085,.181,.246);
  for (const side of [-1,1]) bolt(board,side*.32,.035,0);

  let knob;
  if (hasDial) {
    knob = part('knob',V(0,1.306,0),V(0,2.03,0),.08,.93);
    // Keep the spindle fixed in the middle, scale just the visible finger grip.
    knob.scale.set(dial,1,dial);
    lathe(knob, [[0,.025],[.48,.025],[.537,.04],[.558,.065],[.558,.295],
      [.548,.319],[.504,.339],[0,.339]], steel);
    array(knob, new T.BoxGeometry(.012,.214,.018),satin,132,.559,.18);
    ring(knob,satin,.487,.009,.338);
    disk(knob,steel,.476,.009,.339);
    block(knob, rubber,[.032,.008,.14],[0,.345,.365],.003);
    array(lower,new T.BoxGeometry(.014,.011,.04),steel,36,.806,.63);
  } else {
    disk(board, black,.577,.052,.208);
  }

  const headAt = V(-.94,5.30+offsetY,0);
  const headShift = V(-.58,2.38,0);
  const head = part('cups',headAt,headShift,0,.81);
  head.rotation.order = 'ZXY';
  head.rotation.z = -tilt * .31 / 13;
  head.rotation.x = -.59;
  const axis = V(0,1,0).applyQuaternion(head.quaternion);
  lathe(head, [[0,.52],[.62,.52],[.697,.5],[.748,.46],[.773,.32],[.84,.265],
    [1.079,.19],[1.146,.145],[1.19,.085],[1.204,-.15],[1.2,-.2],[1.18,-.231],
    [1.1,-.231],[1.069,-.20],[1.055,.031],[.99,.078],[0,.078]].reverse(), paint);
  disk(head, rubber, .59, .025,.52);
  ring(head, satin,.63,.009,.516);
  ring(head, rubber,1.18,.021,-.207);
  ring(head, rimLight,1.125,.05,-.237);
  disk(head,rubber,1.04,.025,.065);
  ring(head,steel,.82,.014,.043);
  for (const side of [-1,1]) bolt(head,side*.87,.044,0,Math.PI);
  array(head,new T.BoxGeometry(.025,.017,.076),rubber,64,.9,.035);

  // Closed, pleated frustum. Each fold has its own normals so it casts a
  // separate sliver of shadow when the lamp turns.
  let shadePart;
  if (paper) {
    shadePart = part('shade',headAt.clone(),headShift.clone(),0,.81);
    shadePart.quaternion.copy(head.quaternion);
    const vertices = [];
    const count = 72;
    function fold(i,h) {
      const angle = tau*(i % count)/count;
      const radius = (h ? 1.53 : 1.21)+(i%2 ? .104 : 0);
      return [radius*Math.sin(angle),h ? -.82 : -.14,radius*Math.cos(angle)];
    }
    for (let i=0;i<count;i++) {
      const a=fold(i,0), b=fold(i+1,0), c=fold(i+1,1), d=fold(i,1);
      vertices.push(...a,...b,...c,...a,...c,...d);
    }
    const surface = new T.BufferGeometry();
    surface.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    surface.computeVertexNormals();
    const stock = metal(color ?? '#fff6db',0,.86,{side:T.DoubleSide,emissive:light ?? '#ffbc68'});
    add(shadePart,surface,stock);
  }

  // Separate the optics along their local axis after the head clears the arm.
  // Both disks must travel with the head before the diffuser comes away.
  const optics = [];
  function optic(offset, distance, start) {
    const piece = part('led',headAt.clone().addScaledVector(axis,offset),headShift.clone(),0,.81);
    optics.push({piece,distance,start});
    piece.quaternion.copy(head.quaternion);
    return piece;
  }
  const leds = optic(-.042,1.42,.26);
  disk(leds, satin, 1.045, .082,0);
  disk(leds, porcelain,1.017,.021,-.05);
  ring(leds,gold,.917,.009,-.064);
  ring(leds,gold,.644,.008,-.064);
  array(leds,new T.BoxGeometry(.128,.029,.115),diode,20,.797,-.073);
  array(leds,new T.BoxGeometry(.12,.029,.105),diode,10,.439,-.073);
  disk(leds,steel,.16,.04,-.07);
  const lens = optic(-.193,2.82,.13);
  lathe(lens, [[0,-.116],[.81,-.102],[1.005,-.09],[1.054,-.064],[1.057,.03],
    [1.034,.056],[0,.056]],glass);
  ring(lens,porcelain,1.036,.026,.023);

  // The paired metal strips share the end fittings. The cloth cable follows the inner arc.
  const bridge = part('bridge', V(0,0,0),V(1.14,1.58,0),0,.76);
  const bottomJoint = V(1.54,1.12,0);
  const topJoint = V(.24,5.95+offsetY,0);
  const along = (x,y) => V(x,y+offsetY*T.MathUtils.smoothstep(y,1.6,5.4),0);
  const rail = new T.CatmullRomCurve3([bottomJoint,along(2.28,1.66),along(2.91,3.22),
    along(2.69,4.93),along(1.86,5.92),along(.99,6.18),topJoint]);
  function strip(curve, width, thickness, material, depth) {
    const positions = [], uv = [], index = [];
    const corners = [[-1,-1],[1,-1],[1,1],[-1,1]];
    for (let i=0; i<=100; i++) {
      const pt = curve.getPointAt(i/100), tangent = curve.getTangentAt(i/100);
      for (let side=0; side<4; side++) {
        for (let k=0; k<2; k++) {
          const [normal,z] = corners[(side+k)%4];
          positions.push(pt.x-tangent.y*normal*thickness/2,pt.y+tangent.x*normal*thickness/2,depth+z*width/2);
          uv.push(i/100,k);
        }
        const j=i*8+side*2;
        if (i<100) index.push(j,j+1,j+8,j+8,j+1,j+9);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    add(bridge,geometry,material);
  }
  for (const z of [-.215,.215]) {
    strip(rail,.335,.052,steel,z);
    strip(rail,.342,.025,satin,z);
  }
  cable(bridge,[along(1.36,1.12),along(1.32,1.6),along(1.61,1.87),along(1.99,1.71),
    along(2.55,2.61),along(2.73,3.95),along(2.19,5.29),along(1.28,5.96),
    along(.89,5.84),along(.63,5.19),along(.22,5.53),along(.16,5.87)],.052);
  for (const [p,angle] of [[topJoint,.38],[bottomJoint,.54]]) {
    const shoe = new T.Group();
    shoe.position.copy(p);
    shoe.rotation.z = angle;
    bridge.add(shoe);
    block(shoe,black,[.59,.23,.92],[0,0,0],.075);
    block(shoe,rubber,[.55,.025,.86],[0,-.01,0],.01);
    for (const z of [-.26,.26]) bolt(shoe,0,.116,z);
  }
  // Half-yokes and pivots stay attached to the aluminium cups.
  function bracket(group,y,radius,endpoint) {
    const hoop = add(group,new T.TorusGeometry(radius,.055,8,80,Math.PI),satin,0,y);
    hoop.rotation.x = Math.PI/2;
    hoop.rotation.z = -Math.PI/2;
    const local = endpoint.clone().sub(group.position).applyQuaternion(group.quaternion.clone().invert());
    const start = V(radius,y,0);
    const link = block(group,steel,[.17,start.distanceTo(local)+.11,.235],start.clone().lerp(local,.5).toArray(),.04);
    link.quaternion.setFromUnitVectors(V(0,1,0),local.sub(start).normalize());
    for (const side of [-1,1]) {
      const z = side*radius;
      const pivot = disk(group,steel,.137,.142,y,0,z);
      pivot.rotation.x = Math.PI/2;
      bolt(group,0,y,z+side*.074,side*Math.PI/2);
    }
  }
  bracket(lower,.347,1.175,bottomJoint);
  bracket(head,.017,1.237,topJoint);

  if (hasDial) guide(base,knob,V(0,.53,0),V(0,1.39,0));
  for (const side of [-1,1]) {
    const edge = V(.785*side,0,0).applyQuaternion(head.quaternion).add(headAt);
    guide(head,lens,edge,edge.clone().addScaledVector(axis,-.193));
  }
  guide(lower,bridge,bottomJoint);
  guide(head,bridge,topJoint);

  shadow(base,5.1,5.1,.31);
  shadow(base,7.9,7.9,.14,.5);
  // Keep the light wash on the diffuser plane. A camera-facing sprite cuts
  // straight through the slanted lens when the user rotates the view.
  const glow = add(lens,new T.PlaneGeometry(4.4,4.4),new T.MeshBasicMaterial({
    map:shade,color:light ?? 0xffbc68,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }),0,-.125);
  glow.rotation.x = Math.PI/2;
  glow.userData.shadow = true;
  const spill = new T.PointLight(light ?? 0xffc681,1,7);
  spill.position.y = -.51;
  lens.add(spill);
  // The pool sits on the same plane as the foot and foreshortens in orbit.
  const pool = shadow(base,7.2,5.5,0,headAt.x-axis.x*2.1,.001,-axis.z*1.6);
  pool.material.color.set(light ?? 0xffbf69);
  pool.renderOrder = -1;

  const labels = [
    {...ear, id:'cups', anchor:head, pin:V(-.92,.01,.45), side:'left', row:paper ? .16:.25},
    {...band, id:'bridge', anchor:bridge, pin:V(2.94,3.59+offsetY*.54,.24), side:'right', row:.31},
    {...led,id:'led',anchor:lens,pin:V(-.71,-.08,.27),side:'left',row:paper ? .51:.45},
    {...driver,id:'driver',anchor:board,pin:V(.45,.09,.17),side:'right',row:.65,reveal:.48},
    {...weight,id:'base',anchor:base,pin:V(1.33,.42,.99),side:'right',row:.83}
  ];
  if (hasDial) labels.splice(4,0,
    {...dialPart,id:'knob',anchor:knob,pin:V(0,.345,0),side:'left',row:.7});
  if (paper) labels.push(
    {...pleats,id:'shade',anchor:shadePart,pin:V(-1.3,-.49,.48),side:'left',row:.345});
  let brightness = 0, connected = 1;
  function castLight() {
    const power = brightness*connected;
    glass.emissiveIntensity = power*2.6;
    rimLight.emissiveIntensity = power*(light ? 1.35 :1.65);
    diode.emissiveIntensity = brightness*2.6;
    glow.material.opacity = power*.46;
    spill.intensity = power*10;
    pool.material.opacity = power*.56;
    if (shadePart) shadePart.children[0].material.emissiveIntensity = power*.35;
  }
  function spread(t) {
    root.position.y = -.4*t;
    moveParts(t,() => {
      for (const {piece,distance,start} of optics) {
        piece.position.addScaledVector(axis,-distance*T.MathUtils.smoothstep(t,start,1));
      }
    });
    connected = 1-T.MathUtils.smoothstep(t,0,.32);
    castLight();
  }
  function illuminate(value) {
    brightness = value/100;
    if (hasDial) knob.rotation.y = (brightness-.5)*4.6;
    castLight();
  }
  // Project the outer rims and fittings, excluding the transparent light and
  // shadow planes. Keep the user's pan and zoom independent of auto-framing.
  const target = V(.32,3.15+offsetY*.5,0);
  const outline = [
    [base,plug.position,.2], [head,topJoint.clone().sub(headAt),.53],
    ...rail.getPoints(20).map(p=>[bridge,p,.39])
  ];
  function rim(part,y,radius) {
    for (let i=0;i<24;i++) {
      const a = tau*i/24;
      outline.push([part,V(radius*Math.cos(a),y,radius*Math.sin(a)).applyQuaternion(part.quaternion),0]);
    }
  }
  rim(base,0,1.72);
  rim(head,.52,.7);
  rim(head,.1,1.22);
  rim(lens,-.12,1.06);
  if (paper) rim(shadePart,-.82,1.64);
  const point=V(), inverse=root.quaternion.clone();
  function size(t,camera) {
    let w=6.35+2.6*t+(paper ? .88:0), h=7.65+3.08*t+offsetY;
    if (camera) {
      inverse.copy(camera.quaternion).invert();
      for (const [part,offset,r] of outline) {
        point.copy(offset).add(part.position).add(root.position).sub(target).applyQuaternion(inverse);
        w=Math.max(w,2.04*(Math.abs(point.x)+r));
        h=Math.max(h,2.12*(Math.abs(point.y)+r));
      }
    }
    return [w,h];
  }
  return {root,labels,spread,illuminate,seed:labels[2],target,eye:V(5.1,8.6,17),size};
}

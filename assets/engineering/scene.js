(function (root) {
  'use strict';

  const components = [
    { id: 'platter', code: 'MAT-P01', name: '唱片机转盘', count: '1 件', description: '宽而平的刻纹圆盘作为构型底座，保留原件的圆形轮廓。' },
    { id: 'camera', code: 'MAT-C01', name: '相机镜头组件', count: '1 件', description: '以旧镜头的镜筒和凸面玻璃作为被动光学装饰，展示镜面反射的视觉效果。' },
    { id: 'halo', code: 'MAT-L01', name: '旧 LED 灯带', count: '1 段', description: '薄环位于镜头后方，以浅苔绿光晕表达光效方向。供电与灯带可用性待实物核查。' },
    { id: 'fittings', code: 'MAT-F01', name: '旧五金连接件', count: '8 件', description: '弧形的旧支架托住镜筒，其他小件负责底盘与外壳之间的固定和定位。' },
    { id: 'textile', code: 'MAT-T01', name: '毛绒织物套', count: '1 件', description: '旧毛绒玩具织物包覆音响侧壁，前端网罩保持开放。外套设计为可拆换。' },
    { id: 'speaker', code: 'MAT-S01', name: '旧小音响', count: '1 件', description: '斜向上的网罩保留音响的可辨识特征，工作状态以实物测试为准。' }
  ];

  const mesh = [];
  const TAU = 2 * Math.PI;
  const colors = { black: '#292f2c', rim: '#524630', warmMetal: '#856344', paleMetal: '#b19b78' };
  const unit = vector => {
    const length = Math.hypot(...vector) || 1;
    return vector.map(value => value / length);
  };
  const identity = point => point;
  const faceForward = ([x,y,z]) => [x,z,y];
  const tiltSpeaker = ([x,y,z]) => [x,.60*y - .80*z,.80*y + .60*z];
  const add = (a, b) => a.map((value, i) => value + b[i]);
  const sub = (a, b) => a.map((value, i) => value - b[i]);
  const scale = (vector, amount) => vector.map(value => value * amount);
  const cross = ([x,y,z], [a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];

  function face(id, vertices, normal, color, offset, options = {}) {
    mesh.push({ id, vertices, normal: unit(normal), color, offset, edge: options.edge || false, glow: options.glow || false });
  }

  function place(position, rotation = identity) {
    return point => add(position, rotation(point));
  }

  // A lathe profile runs from low axial position to high. The ends remain open
  // unless the profile itself closes them, which keeps the textile sleeve hollow.
  function lathe(id, position, profile, segments, color, offset, options = {}) {
    const rotation = options.rotation || identity;
    const local = place(position, rotation);
    const turn = options.turn || 0;
    const span = options.span || TAU;
    const point = (radius, height, theta) => local([radius * Math.cos(theta),height,radius * Math.sin(theta)]);
    for (let i = 0; i < profile.length - 1; i++) {
      const [radius, height] = profile[i];
      const [nextRadius, nextHeight] = profile[i + 1];
      for (let sector = 0; sector < segments; sector++) {
        const a = turn + span * sector / segments;
        const b = turn + span * (sector+1) / segments;
        const middle = (a + b) / 2;
        const radial = nextHeight - height;
        const axial = radius - nextRadius;
        const vertices = [point(radius,height,a),point(radius,height,b),point(nextRadius,nextHeight,b),point(nextRadius,nextHeight,a)];
        const normal = rotation([radial * Math.cos(middle),axial,radial * Math.sin(middle)]);
        const tint = typeof color === 'function' ? color(i, sector, middle) : color;
        face(id, vertices, normal, tint, offset, options);
      }
    }
  }

  function cuboid(id, position, [width,height,depth], color, offset) {
    const world = place(position);
    const [x,y,z] = [width/2,height/2,depth/2];
    for (const [vertices,normal] of [
      [[[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],[0,0,1]],
      [[[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]],[0,0,-1]],
      [[[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]],[1,0,0]],
      [[[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]],[-1,0,0]],
      [[[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]],[0,1,0]],
      [[[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]],[0,-1,0]]
    ]) face(id, vertices.map(world), normal, color, offset, { edge:true });
  }

  function bentStrap(id, path, width, thickness, color, offset) {
    function outline(point, direction) {
      const lateral = unit([direction[1],-direction[0],0]);
      const across = scale(lateral, width / 2);
      return [add(point, across),sub(point, across)].flatMap(([x,y,z]) => [[x,y,z + thickness / 2],[x,y,z - thickness / 2]]);
    }
    const sections = path.map((point,index) => outline(point,sub(path[Math.min(path.length-1,index+1)],path[Math.max(0,index-1)])));
    for (let i = 0; i < sections.length - 1; i++) {
      const a = sections[i];
      const b = sections[i+1];
      const side = unit(sub(a[0],a[2]));
      face(id,[a[0],a[2],b[2],b[0]],[0,0,1],color,offset,{edge:true});
      face(id,[a[1],a[3],b[3],b[1]],[0,0,-1],color,offset,{edge:true});
      face(id,[a[0],a[1],b[1],b[0]],side,color,offset,{edge:true});
      face(id,[a[2],a[3],b[3],b[2]],scale(side,-1),color,offset,{edge:true});
    }
  }

  const uniform = (value, shade) => {
    const other = value + shade;
    return [value,other,Math.round((value+other)/2)].map(channel => Math.max(0,Math.min(255,channel)).toString(16).padStart(2,'0')).join('');
  };
  const platterOffset = [0,-.51,0];
  const platterProfile = [[0,-.17],[2.03,-.17],[2.17,-.135],[2.22,-.09],[2.22,.018],[2.17,.095],[2.08,.12]];
  for (let groove = 0; groove < 18; groove++) {
    const radial = 2.06-groove*.095;
    platterProfile.push([radial,.121],[radial-.019,.115]);
  }
  platterProfile.push([.38,.122],[.21,.126],[0,.126]);
  lathe('platter',[0,0,0],platterProfile,42,(band,sector,angle) => {
    if (band === 3) return sector % 7 === 0 ? '#61533d' : '#3f3f36';
    if (band > platterProfile.length - 5) return '#535953';
    const gloss = Math.max(0,Math.cos(angle - .74));
    const shade = band > 6 && band % 2 === 1 ? 38 : 49;
    const scuff = ((sector * 41 + band * 13) % 41) === 0 ? 11 : 0;
    return `#${uniform(Math.round(shade+gloss*17+scuff),5)}`;
  },platterOffset);
  lathe('platter',[0,.119,0],[[.12,0],[.129,.018],[.105,.034],[0,.034]],24,'#777c70',platterOffset);

  const fittingOffset = [-.72,.19,-.54];
  const curvedBase = [[-1.22,.13,-.33],[-1.33,.28,-.32],[-1.39,.54,-.31],[-1.37,.87,-.27],[-1.25,1.19,-.22],[-1.02,1.48,-.15],[-.74,1.65,-.05],[-.54,1.66,.04]];
  bentStrap('fittings',curvedBase,.25,.17,colors.warmMetal,fittingOffset);
  bentStrap('fittings',curvedBase.map(([x,y,z]) => [x+.036,y,z+.079]),.032,.017,colors.paleMetal,fittingOffset);
  bentStrap('fittings',[[-.74,.14,-.60],[-.77,.33,-.65],[-.78,.67,-.72],[-.84,1.10,-.76],[-.91,1.57,-.82]],.185,.125,colors.warmMetal,fittingOffset);
  cuboid('fittings',[-1.26,.164,-.35],[.53,.083,.44],colors.rim,fittingOffset);
  cuboid('fittings',[-.74,.162,-.60],[.48,.083,.46],colors.rim,fittingOffset);
  for (const [x,z] of [[-1.43,-.47],[-1.08,-.26],[-.87,-.71],[-.63,-.48],[-.29,1.37],[1.39,.47]]) {
    lathe('fittings',[x,.17,z],[[.036,-.08],[.036,.008],[.08,.008],[.08,.06],[.07,.073],[0,.073]],6,colors.paleMetal,fittingOffset,{edge:true});
    lathe('fittings',[x,.244,z],[[.027,0],[0,.001]],6,'#3b4039',fittingOffset);
  }

  const haloOffset = [.48,.69,-.86];
  const haloCenter = [.28,1.84,-.79];
  const haloArc = {rotation:faceForward,turn:.40,span:4.37};
  lathe('halo',haloCenter,[[1.25,-.058],[1.34,-.058],[1.37,-.037],[1.37,.026],[1.34,.055],[1.26,.057],[1.235,.025],[1.235,-.034],[1.25,-.058]],64,'#515a50',haloOffset,haloArc);
  lathe('halo',haloCenter,[[1.298,.056],[1.334,.059],[1.328,.071],[1.279,.074],[1.271,.065]],72,(band,sector) => {
    if (band === 0) return '#5f6c52';
    return sector % 13 < 5 ? '#f0e8ac' : '#e2edbd';
  },haloOffset,{...haloArc,glow:true});

  const cameraOffset = [-1.17,.34,.28];
  const lens = [-.63,1.69,.20];
  lathe('camera',lens,[[0,-.35],[.40,-.35],[.41,-.27],[.54,-.26],[.57,-.13],[.57,.39],[.63,.40],[.67,.46],[.67,.57],[.62,.61],[.52,.61],[.49,.55]],48,(band,sector) => {
    if (band === 8 || band === 9) return sector % 6 ? '#837e6a' : '#bab497';
    if (band === 5) return sector % 2 ? '#353b37' : '#505850';
    return band % 3 === 0 ? '#383e3a' : '#4a504b';
  },cameraOffset,{rotation:faceForward});
  for (const axial of [-.13,-.06,.02,.13,.32]) {
    lathe('camera',lens,[[.57,axial],[.581,axial+.017],[.579,axial+.031],[.57,axial+.046]],48,(band,sector) => sector % 2 ? '#626961' : '#444e45',cameraOffset,{rotation:faceForward});
  }
  lathe('camera',lens,[[.53,.587],[.49,.593],[.46,.628],[.37,.682],[.26,.727],[.15,.754],[.07,.765],[0,.77]],48,(band,sector,angle) => {
    const glint = Math.max(0,Math.cos(angle-2.38));
    if (band === 0) return '#787561';
    if (band === 1) return '#2c433e';
    if (band === 2 && glint > .91) return '#b9cfc0';
    if (band === 4 && glint > .86) return '#91bcac';
    if (band === 3 && glint > .64) return '#446c60';
    if (band > 4 && glint < .68) return '#263b36';
    return (band + Math.floor(sector/8)) % 2 === 0 ? '#526458' : '#3c5147';
  },cameraOffset,{rotation:faceForward});

  const speaker = [.99,.66,.80];
  const speakerOffset = [1.22,.12,.40];
  const sleeveOffset = [.18,.85,1.19];
  lathe('speaker',speaker,[[0,-.39],[.39,-.39],[.48,-.36],[.54,-.29],[.60,.17],[.65,.28],[.64,.41],[.59,.43],[0,.43]],48,(band,sector) => {
    if (band === 5 || band === 6) return sector % 9 ? '#797b69' : '#adab92';
    if (band === 7) return '#55584a';
    return colors.black;
  },speakerOffset,{rotation:tiltSpeaker});
  const speakerLocal = place(speaker, tiltSpeaker);
  for (let row = -5; row <= 5; row++) {
    for (let column = -5; column <= 5; column++) {
      const x = column * .099 + (row % 2) * .049;
      const z = row * .087;
      if (Math.hypot(x,z) > .53) continue;
      const radius = .025 + Math.max(0,.55-Math.hypot(x,z))*.017;
      const hole = Array.from({length:6}, (_,i) => speakerLocal([x+radius*Math.cos(i*TAU/6),.439,z+radius*Math.sin(i*TAU/6)]));
      face('speaker',hole,tiltSpeaker([0,1,0]),(row+column) % 3 ? '#101610' : '#485246',speakerOffset);
    }
  }
  lathe('textile',speaker,[[.475,-.355],[.587,-.35],[.633,-.31],[.650,-.22],[.683,.09],[.701,.225],[.675,.28],[.602,.284],[.563,.256],[.557,.11],[.541,-.14],[.475,-.355]],44,(band,sector) => {
    const palette = ['#53684f','#5d7658','#677c60','#536d51','#71866a','#495e49','#63755b'];
    return palette[(band*2 + sector*4) % palette.length];
  },sleeveOffset,{rotation:tiltSpeaker});
  for (let row = 0; row < 7; row++) {
    for (let sector = 0; sector < 37; sector++) {
      const theta = TAU * (sector + (row % 2) * .5) / 37;
      const height = -.30 + row * .087;
      const radius = .627 + (height+.30)*.138;
      const random = ((row*41+sector*23) % 19)/19;
      const placeFiber = (extra, axial, angular) => speakerLocal([(radius+extra)*Math.cos(theta+angular),height+axial,(radius+extra)*Math.sin(theta+angular)]);
      const a = placeFiber(.001,-.021,-.035);
      const b = placeFiber(.006,-.01,.026);
      const c = placeFiber(.024+.028*random,.027,.009);
      const normal = cross(sub(b,a),sub(c,a));
      face('textile',[a,b,c],normal,random > .58 ? '#829575' : '#667a5e',sleeveOffset);
      face('textile',[a,c,b],scale(normal,-1),'#52694d',sleeveOffset);
    }
  }

  const scene = { mesh, components };
  if (typeof module === 'object' && module.exports) module.exports = scene;
  else root.ReFormEngineeringScene = scene;
})(typeof globalThis === 'object' ? globalThis : this);

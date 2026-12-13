// Companion sketches. Colours and attributes here come from the constrained local palette.
const flower=(x,y,c,size=1)=>!c?'':`<g transform="translate(${x} ${y}) scale(${size})" stroke-width="1.3">
  ${[0,90,180,270].map(a=>`<ellipse cy="-9" rx="7" ry="10" transform="rotate(${a})" fill="${c}"/>`).join('')}
  <circle r="3.7" fill="#fbdf67"/></g>`;
const guide=`<path class="guide" d="M28 228l250 1M42 240l9-17M255 236l5-20"/>`;
const plant=(x,y,o)=>`<path d="M${x} ${y}q-7-20-2-40m2 23q-19-1-23-19 16 0 23 19m-2-9q2-17 19-21 0 13-19 21" fill="${o.leaf}"/>
${flower(x-2,y-41,o.bloom,.78)}`;
function clock(o){
 return guide+`<rect x="44" y="70" width="211" height="145" rx="7" fill="#fdf4d5" />
 <path d="M45 75l9-9 197 1 9 6-1 134-5 8V76Z" fill="url(#hatch)"/>
 <rect x="53" y="80" width="193" height="120" rx="5" fill="none" stroke-width="1"/>
 <path d="M62 87h61v30l-20 1v43h14v26H62Z" fill="#466966"/>
 <path d="M67 111h11v46H68m16-41v56h24M91 111v33m-25 22h10v15h-9" stroke="#fbda82" stroke-width="1.4"/>
 <circle cx="77" cy="99" r="11" fill="#262b30"/><circle cx="77" cy="99" r="6" fill="#698b95"/>
 <rect x="93" y="92" width="22" height="16" fill="url(#hatch)"/>
 <rect x="132" y="87" width="102" height="59" rx="5" fill="#fff"/>
 <path d="M152 102v31m22-31h-13v31h13zm11 9v2m0 12v2m10-25v13h12v-13m0 0v31m20-31h-12v14h12v16h-12" stroke-width="3.6"/>
 <path d="M82 191Q124 193 156 165m-48 21q16-2 30 6m43-4 19-26" stroke="#698156"/>
 ${flower(148,171,o.bloom,1.18)}${flower(205,167,o.bloom,.76)}
 <path d="M32 213l16-10 196-1 21 10v17l-231 1Z" fill="${o.shell}"/>
 <path d="M32 213l232-1m-18 1v15M45 218l107 1m41 3h24" stroke-width="1.4"/>`;
}
function denim(o){
 return guide+`<path d="M106 36q-3-23 45-22t41 24" stroke-width="4"/>
 <path d="M88 40Q151 20 210 40L240 209Q150 233 61 209Z" fill="${o.light}" fill-opacity="${o.brightness}"/>
 <path d="M91 43q53 9 116 0M63 197q94 26 175 0M92 46 72 199m46-158-9 164m73-162 13 165m9-165 21 159" stroke-dasharray="4 4" stroke-width="1.2"/>
 <path d="M70 152l-5 32m164-30 9 43m-29-123 8 46" stroke="url(#hatch)" stroke-width="6"/>
 <path d="M115 135l12-54 64 13-10 50Z" fill="white"/><path d="m125 120 8-31 47 10-7 30Z" fill="#cfdbdc"/>
 <path d="M129 116l23-16 24 26" fill="#879d74"/>
 <path d="M101 113l99 1-4 58-43 22-50-21Z" fill="${o.shell}"/>
 <path d="M107 119l86 1-3 48-38 19-43-19Z" stroke="#e4ca88" stroke-dasharray="4 3" stroke-width="1.6"/>
 <path d="M90 32q66-9 121 0v12q-58-7-121 0zm-28 173q94 18 177 0l1 13q-94 25-179 1Z" fill="${o.shell}"/>`;
}
function toy(o){
 return guide+`<path d="M62 208V117C56 6 236-1 239 118V208Z" fill="#ecf6f8" fill-opacity=".63"/>
 ${o.power===false?'<path d="M119 36v-9q30-11 64 0v9q-30 9-64 0Z" fill="#b68851"/><path d="M124 28q21 9 52 1" stroke-width="1"/>':'<path d="M116 35v-9q34-12 70 0v9q-34 9-70 0Z" fill="#454743"/><path d="M126 43l-9 13m34-9v13m24-17 10 13" stroke="#dfa725" stroke-width="3"/>'}
 <path d="M72 136Q65 61 124 48M228 113v54" stroke="white" stroke-width="7"/>
 <path d="M55 197Q138 181 246 199v26q-89 26-191 0Z" fill="${o.shell}"/>
 <ellipse cx="151" cy="199" rx="93" ry="14" fill="${o.leaf}"/>
 <path d="M78 195q2-22 28-14 22-9 27 12m37-1q5-24 28-11 27-7 26 15" fill="${o.leaf}"/>
 <path d="M135 155l-3 39h12l6-39m12 0 4 39h14l-3-39" fill="url(#hatch)"/>
 <path d="M124 132l-15 6-9 28 10 3 17-23m53-14 15-10 6-18 9 2-2 27-23 14" fill="#576f88"/>
 <rect x="122" y="120" width="62" height="49" rx="5" fill="#597c9a"/>
 <rect x="131" y="129" width="44" height="20" fill="#eff4ee"/>
 <path d="M135 134h34m-34 6h34m-34 5h34m-16-49V75"/><circle cx="153" cy="75" r="5" fill="#e67351"/>
 <rect x="128" y="87" width="49" height="35" rx="5" fill="#8db4bf"/>
 <circle cx="141" cy="102" r="6" fill="#fff"/><circle cx="164" cy="102" r="6" fill="#fff"/><path d="M143 114h19"/>
 ${plant(92,194,o)}`
}
function garden(o){
 return guide+`<path d="M34 185L111 87l152 4v22L187 220H35Z" fill="url(#hatch)"/>
 <path d="M32 185q-2-3 5-12l65-85q6-7 15-7l139 1q14 1 6 13l-69 100q-6 7-23 7l-124-1q-14-1-14-16Z" fill="${o.shell}"/>
 <path d="M56 180l60-86 125-1-65 94Z" fill="#ede0c2"/>
 <path d="M61 174q12-42 23-39-2-18 19-21 7-28 45-11 19-4 30 15-3 12-34 13t-39 46ZM147 180q-8-40 33-44t19 17l-25 28Z" fill="${o.leaf}"/>
 ${plant(113,132,o)}${plant(166,164,o)}
 <path d="M89 194h38m-3-23 8-2m8-15 6 1m7-13 3 1" stroke-width="4" stroke-linecap="round"/>`;
}
function nightlight(o){
 return guide+`<path d="M190 105l40 119h-16l-38-84Z" fill="url(#hatch)"/>
 <rect x="82" y="31" width="122" height="197" rx="16" fill="${o.shell}"/>
 <path d="M195 35l7 7v176l-7 6" fill="none" stroke="#fff8"/>
 <rect x="94" y="49" width="98" height="154" rx="4" fill="white"/>
 <path d="M132 40h23"/><circle cx="144" cy="215" r="5" fill="#ededed"/>
 <rect x="94" y="49" width="98" height="154" rx="4" fill="${o.light}" opacity="${o.brightness}"/>
 <path d="M57 111l-18-5m21 28-23 6m24-55L42 72m181 24 18-13m-15 34 24-2m-23 24 17 5" stroke="${o.light}" stroke-width="5"/>`;
}
function frame(o){
 return guide+`<path d="M39 77l12-9h213v149l-10 10H39Z" fill="url(#hatch)"/>
 <rect x="36" y="76" width="220" height="152" rx="4" fill="${o.shell}"/>
 <rect x="46" y="88" width="200" height="128" rx="16" fill="#343637"/>
 <path d="M55 143v19" stroke="#ddd"/><circle cx="236" cy="152" r="5" fill="#ededed"/>
 <rect x="64" y="99" width="162" height="106" fill="white"/>
 <rect x="69" y="104" width="152" height="96" fill="#dbebe6"/><circle cx="167" cy="125" r="12" fill="#e5af5b"/>
 <path d="M69 156l36-24 48 25 38-19 30 15v46H69Z" fill="#8b9f72"/><path d="M69 173l152-13v40H69Z" fill="#7a9daf"/>
 ${flower(193,180,o.bloom)}`;
}
export const otherArt={clock,toy,denim,garden,nightlight,frame};

// Small product sketches for the three existing headphone recipes.
const shade=(x,y,rx)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="6" fill="#dbdcd6" stroke="none"/>';
const ink='<defs><pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#555753" stroke-width=".8"/></pattern></defs>';
function lamp(o){return `
<path d="M79 233h150m-32 1 12-12" class="guide"/>
<g transform="translate(0 ${o.drop}) scale(1 ${1-o.drop/200})"><path d="M178 201C283 145 236 6 152 38Q138 43 127 61L122 57C152 -8 253 25 249 113Q247 178 183 209Z" fill="url(#hatch)"/>
<path d="M179 195C258 146 233 27 165 44Q143 49 134 67L130 63C163 6 236 47 232 110Q231 170 179 199Z" fill="#ecece8"/>
<path d="M138 56l-11-5-10 19 13 5zM202 182l9 9-17 15-9-10z" fill="#373833"/>
</g><g transform="translate(0 ${o.drop*.75}) rotate(${o.tilt} 128 60)">
 <path d="M53 99V86q2-13 14-17l6-10Q112 44 146 59l4 11q13 2 13 17v12Z" fill="${o.shell}"/>
 <path d="M76 61Q115 50 145 62M62 80l0 18m4-18v18m8-22 -3 21" stroke="white" stroke-width="1"/>
 ${o.paper ? '<path d="M61 75L36 105Q103 131 180 105L154 75Q105 58 61 75Z" fill="'+(o.shell==='#454743'?'#fff6db':o.shell)+'" /><path d="M70 74l-14 35m27-37-8 41m21-43-2 44m16-44 1 44m12-44 6 43m10-41 10 38m-2-36 17 33" stroke="#947355" stroke-width="1.5"/>' : ''}
<g transform="translate(108 ${o.paper ? 107 : 98}) scale(${o.paper?1.28:1} 1) translate(-108 -98)">
<ellipse cx="108" cy="98" rx="54" ry="21" fill="${o.light}" opacity="${o.brightness*.44}" stroke="none"/>
<ellipse cx="108" cy="97" rx="55" ry="13" fill="#fff"/>
 <ellipse cx="108" cy="98" rx="49" ry="9.5" fill="${o.light}" opacity="${o.brightness}"/><path d="M68 114L47 133m52-17-6 27m38-27 15 20" stroke="${o.ray}" opacity="${o.brightness}"/>
</g></g>
<path d="M82 210Q149 195 213 210v19q-60 15-131 1Z" fill="url(#hatch)"/><ellipse cx="147" cy="210" rx="65" ry="12" fill="white"/>
<path d="M97 209v-9q0-11 49-11t49 11v9q-49 10-98 0" fill="#3c3c3b"/>
<ellipse cx="146" cy="199" rx="48" ry="8" fill="#777874"/>
<g transform="translate(146 199) scale(${o.dial}) translate(-146 -199)"><path d="M126 197v-13h39v13q-19 6-39 0Z" fill="url(#hatch)"/><ellipse cx="145.5" cy="184" rx="19.5" ry="4.5" fill="white"/>
<path d="M103 180C101 165 151 163 172 174l-5-8m5 8-10 2" stroke="#2549b4"/></g>`;}
const band=`<path d="M45 172Q27 42 145 35T255 171l-10 8C254 94 212 42 150 42S46 95 55 173Z" fill="url(#hatch)"/>
<path d="M64 170C39 57 167-3 225 91q22 36 12 90l-6-4C251 26 40 30 70 173Z" fill="#e6e5e1"/>
<path d="M40 125l23-2 7 47-25 5zM242 126l20 2-4 45-22-1Z" fill="#444541"/>
<path d="M46 135l3 27m198-29-3 32" stroke="#fafafa" stroke-width="1.4"/>
<path d="M23 142l12-2m230 0 14 2M24 228H277M124 30l62-1" class="guide"/>`;
function pot(x,y,o){
 return '<g transform="translate('+x+' '+y+')">'+`
 <path d="M-52 0L-48 45Q0 72 48 45L52 0Z" fill="${o.shell}"/>
 <path d="M-50 9Q0 34 49 9L48 22Q0 45-49 24Z" fill="url(#hatch)"/>
 <path d="M-49 25Q0 47 48 23M-42 28l2 14" stroke="white" stroke-width="1.1"/>
 <ellipse rx="52" ry="14" fill="#e5e5db"/>
 <path d="M-47 1Q-49-20-35-21Q-29-33-18-27Q-8-47 9-33Q28-35 30-20Q46-22 46 1Q3 17-47 1Z" fill="${o.leaf}"/>
 <path d="M-39-4l4-8 2 7 6-11 5 5M-16-17l5-6 4 5 7-8 6 4M-7-3l7-10 5 6 4-6M25-8l4-6 5 7" stroke="#435931" stroke-width="1.6"/>
 </g>`;
}
function moss(o){return (o.handle?band:'')+pot(100,174,o)+pot(205,172,o)+`<path d="M170 136q-2-18 6-27m-3 9q-19-1-17-13 11-2 17 13m1-5q4-15 16-13-4 12-16 13" fill="${o.leaf}"/>`+(o.bloom?[84,132,208].map((x,i)=>`<g transform="translate(${x} ${96+i%2*21})"><path d="M0 0Q8 28 0 ${54-i%2*21}"/>${[0,72,144,216,288].map(a=>`<ellipse cy="-10" rx="8" ry="11" fill="${o.bloom}" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#ffdc73"/></g>`).join(''):'')}
function cone(x){
 return '<g transform="translate('+x+' 181)">'+[35,31,27,19,10].map((r,i)=>'<circle r="'+r+'" fill="'+["#fefefb","#393b37","#f1f0eb","url(#hatch)","#454443"][i]+'"/>').join("")+'</g>';
}
function speaker(o){return (o.handle?band:'')+`<path d="M51 132l29-12 162 9 13 9v80l-22 14-182-6z" fill="url(#hatch)"/>
<path d="M50 131l184 6v95l-184-6Z" fill="${o.shell}"/>
<path d="M55 139l170 5M57 216l169 5m-168-70 35 1m19 65 89 1M234 137l16-7" stroke="#98623d" stroke-width="1.5"/>
<path d="M28 169q-7 13-1 24m-10-30q-12 20-1 36m254-29q6 9 1 23m10-29q11 16 1 34" stroke="#2147b4"/>
`+cone(98)+cone(187)+(o.dial?`<g transform="translate(143 155) scale(${o.dial})"><circle r="11" fill="url(#hatch)"/><path d="M0 0l5-7"/></g>`:'')}

import {otherArt} from './objects.js';
import {accordion} from './accordion-art.js';
const artists={accordion,lamp,moss,speaker,...otherArt};
export function study({kind,options}){
 return '<svg xmlns="http://www.w3.org/2000/svg" class="drawing" aria-hidden="true" viewBox="0 0 300 270" stroke="#242520" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+ink+'<style>.guide{stroke:#a3a397;stroke-width:1;stroke-dasharray:5 7;opacity:.72}</style>'+shade(147,233,kind==="lamp"?79:108)+artists[kind](options)+'</svg>';
}
export const sketchURL = sheet=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(study(sheet));

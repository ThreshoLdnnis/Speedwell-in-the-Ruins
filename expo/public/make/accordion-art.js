// The paper expands between two ear pads. All fittings follow the same arch.
export function accordion(o) {
  const ear = side => `<g transform="translate(150 0) scale(${side} 1)">
    <path d="M89 123 Q86 88 86 69 L99 68 Q99 122 101 167 L93 193 Z" fill="${o.shell}"/>
    <path d="M91 77 L92 108 M95 117 L97 155" stroke="white" stroke-width="1.5"/>
    <rect x="89" y="171" width="14" height="40" rx="7" fill="url(#hatch)"/>
    <ellipse cx="80" cy="187" rx="15" ry="46" fill="${o.shell}"/>
    <path d="M78 145 Q56 171 75 225" stroke="white" stroke-width="1.3"/>
    <circle cx="93" cy="184" r="3" fill="#ece9de"/>
  </g>`;
  const ribs = [];
  for (let i=-6;i<=6;i++) {
    const x=150+i*11, rise=1-(i/6)**2;
    ribs.push(`<path d="M${x} ${148-rise*29} l5 -8 6 8 Q${x+19} 177 ${x+11} ${217+rise*9} l-6 6 -5 -7 Q${x-9} 184 ${x} ${148-rise*29}Z" fill="#fff8e9" stroke-width="1.2"/>
      <path d="M${x} ${148-rise*29} l5 -8 6 8 Q${x+19} 177 ${x+11} ${217+rise*9} l-6 6 -5 -7 Q${x-9} 184 ${x} ${148-rise*29}Z" stroke="none" fill="${o.light}" opacity="${o.brightness*.78}"/>
      <path d="M${x} ${148-rise*29} l5 15 6 -15 m-6 15 v${49+rise*36}" stroke-width="1.1" stroke="#785d41" opacity=".67"/>`);
  }
  return `<path class="guide" d="M24 233h252M150 12v73"/>
    <path d="M55 76C71 -1 226 -3 245 76L240 77C218 5 78 9 60 78Z" fill="url(#hatch)"/>
    <path d="M104 110l-12-9m59 -4V82m41 24 9-10" stroke="#2549b4"/>
    ${ribs.join('')}${ear(-1)}${ear(1)}`;
}

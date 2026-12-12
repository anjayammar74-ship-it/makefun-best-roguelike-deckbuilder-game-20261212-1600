// Original SVG art, drawn in code: the greenhouse, Wren the gardener,
// every pest, and the little scene printed on each card. No image files.

export function backdropSvg() {
  let arches = '';
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 275;
    arches += `<path d="M${x} 800 L${x} 300 Q${x + 110} 90 ${x + 220} 300 L${x + 220} 800" fill="rgba(191,232,221,0.07)" stroke="rgba(191,232,221,0.28)" stroke-width="5"/>
      <path d="M${x + 110} 150 L${x + 110} 800 M${x} 430 L${x + 220} 430" stroke="rgba(191,232,221,0.16)" stroke-width="4"/>`;
  }
  let leaves = '';
  const leafSpots = [[40, 120], [150, 60], [330, 96], [560, 44], [790, 84], [1010, 52], [1210, 130], [90, 660], [1180, 640]];
  leafSpots.forEach(([x, y], i) => {
    leaves += `<g transform="translate(${x} ${y}) rotate(${i * 37 % 70 - 35})" fill="rgba(46,125,91,0.8)">
      <path d="M0 0 Q34 -44 74 -34 Q52 12 0 0Z"/><path d="M0 0 Q-30 -40 -66 -26 Q-44 16 0 0Z" opacity=".75"/>
      <path d="M0 0 Q6 -52 34 -72 Q44 -24 0 0Z" opacity=".6"/></g>`;
  });
  let pollen = '';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % 1280, y = (i * 211) % 760, r = 3 + (i % 4) * 2;
    pollen += `<circle class="pollen-dot" cx="${x}" cy="${y}" r="${r}" fill="rgba(255,233,168,0.5)"/>`;
  }
  return `<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <circle cx="1055" cy="128" r="150" fill="rgba(255,209,102,0.28)"/>
    <circle cx="1055" cy="128" r="82" fill="rgba(255,236,180,0.75)"/>
    ${arches}${leaves}${pollen}
    <path d="M0 800 Q320 716 640 752 Q960 788 1280 724 L1280 800Z" fill="rgba(8,40,34,0.85)"/>
  </svg>`;
}

export function heroSvg() {
  return `<svg viewBox="0 0 240 280" role="img" aria-label="Wren, the last gardener">
    <ellipse cx="120" cy="266" rx="76" ry="12" fill="rgba(0,0,0,0.35)"/>
    <path d="M78 258 L92 150 Q120 132 148 150 L164 258 Q120 272 78 258Z" fill="#1d6a4a"/>
    <path d="M92 150 Q120 132 148 150 L156 258 Q120 268 86 258Z" fill="#2e8a5f"/>
    <path d="M104 158 L120 246 L138 158 L128 148 L120 160 L112 148Z" fill="#f6ecd4"/>
    <rect x="98" y="196" width="46" height="12" rx="6" fill="#8a5a24"/>
    <rect x="114" y="194" width="15" height="16" rx="3" fill="#f2b544"/>
    <circle cx="120" cy="112" r="34" fill="#f2c49b"/>
    <path d="M86 108 Q84 66 120 62 Q156 66 154 108 Q140 84 120 86 Q100 84 86 108Z" fill="#5b3a1e"/>
    <ellipse cx="120" cy="72" rx="58" ry="14" fill="#d9a441"/>
    <path d="M92 70 Q96 34 120 32 Q144 34 148 70Z" fill="#e9b558"/>
    <path d="M92 66 Q120 76 148 66 L148 74 Q120 84 92 74Z" fill="#2e7d5b"/>
    <circle cx="108" cy="112" r="4" fill="#10231c"/><circle cx="132" cy="112" r="4" fill="#10231c"/>
    <path d="M110 128 Q120 136 131 128" stroke="#8a4b2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="96" cy="124" r="7" fill="rgba(239,111,92,0.55)"/><circle cx="144" cy="124" r="7" fill="rgba(239,111,92,0.55)"/>
    <path d="M88 140 Q120 156 152 140 L158 160 Q120 178 82 160Z" fill="#ef6f5c"/>
    <path d="M84 158 Q52 178 44 214" stroke="#1d6a4a" stroke-width="19" fill="none" stroke-linecap="round"/>
    <path d="M156 158 Q188 172 198 202" stroke="#1d6a4a" stroke-width="19" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="218" r="11" fill="#f2c49b"/><circle cx="200" cy="206" r="11" fill="#f2c49b"/>
    <g transform="translate(196 196) rotate(24)" stroke="#cfd8dc" stroke-width="6" stroke-linecap="round">
      <path d="M0 0 L34 -30"/><path d="M0 0 L38 -8"/><circle cx="-4" cy="6" r="8" fill="none" stroke="#f2b544"/>
      <circle cx="4" cy="14" r="8" fill="none" stroke="#f2b544"/>
    </g>
    <g transform="translate(18 214)">
      <path d="M8 22 L14 52 L46 52 L52 22Z" fill="#b87333"/>
      <path d="M52 28 L76 12 L80 20 L56 38Z" fill="#9a5a24"/>
      <path d="M10 22 Q30 4 50 22" stroke="#8a5a24" stroke-width="6" fill="none"/>
      <circle cx="84" cy="8" r="4" fill="#bfe8dd"/><circle cx="92" cy="18" r="3" fill="#bfe8dd"/>
    </g>
    <path d="M96 258 L92 274 L116 274 L118 260Z" fill="#4a3205"/><path d="M126 260 L128 274 L152 274 L146 258Z" fill="#4a3205"/>
    <path d="M150 44 q16 -20 34 -14 q-6 20 -26 22Z" fill="#57b47e"/>
  </svg>`;
}

const ENEMY_ART = {
  aphid: `<ellipse cx="120" cy="262" rx="82" ry="12" fill="rgba(0,0,0,.35)"/>
    <path d="M58 220 L34 258 M84 232 L74 264 M160 232 L172 264 M186 216 L212 250" stroke="#3f6212" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="122" cy="186" rx="82" ry="62" fill="#84cc16"/>
    <ellipse cx="122" cy="168" rx="70" ry="46" fill="#a3e635"/>
    <circle cx="86" cy="158" r="13" fill="#65a30d" opacity=".7"/><circle cx="148" cy="140" r="10" fill="#65a30d" opacity=".7"/>
    <circle cx="168" cy="196" r="15" fill="#65a30d" opacity=".55"/>
    <path d="M52 176 Q18 150 30 112 Q58 128 62 164Z" fill="#65a30d"/>
    <path d="M30 112 q-16 -26 -34 -26 M38 122 q-24 -12 -40 -4" stroke="#3f6212" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="58" cy="168" r="11" fill="#fff"/><circle cx="55" cy="170" r="6" fill="#10231c"/>
    <path d="M30 196 Q52 210 76 198 L66 216 L54 202 L42 216Z" fill="#fff"/>
    <path d="M196 150 q34 -8 40 -38 q-30 2 -44 26Z" fill="#4d7c0f"/>`,
  mite: `<ellipse cx="120" cy="262" rx="76" ry="12" fill="rgba(0,0,0,.35)"/>
    <path d="M56 224 L28 258 M86 238 L78 266 M156 238 L166 266 M186 220 L214 252" stroke="#7c2d12" stroke-width="12" stroke-linecap="round"/>
    <path d="M36 216 Q30 118 120 104 Q210 118 204 216 Q120 244 36 216Z" fill="#b45309"/>
    <path d="M52 208 Q52 130 120 118 Q188 130 188 208 Q120 228 52 208Z" fill="#d97706"/>
    <path d="M120 118 L120 222 M74 128 Q66 176 76 216 M166 128 Q174 176 164 216" stroke="#92400e" stroke-width="7" fill="none"/>
    <circle cx="88" cy="162" r="9" fill="#7c2d12" opacity=".65"/><circle cx="150" cy="146" r="12" fill="#7c2d12" opacity=".5"/>
    <circle cx="98" cy="190" r="10" fill="#fff"/><circle cx="142" cy="190" r="10" fill="#fff"/>
    <circle cx="98" cy="192" r="5" fill="#10231c"/><circle cx="142" cy="192" r="5" fill="#10231c"/>
    <path d="M96 216 Q120 204 144 216" stroke="#451a03" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M62 116 q-14 -30 -38 -34 M178 116 q14 -30 38 -34" stroke="#92400e" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  imp: `<ellipse cx="120" cy="262" rx="70" ry="12" fill="rgba(0,0,0,.35)"/>
    <path d="M92 210 L84 260 M148 210 L158 260" stroke="#365314" stroke-width="17" stroke-linecap="round"/>
    <path d="M74 214 Q66 128 120 118 Q174 128 166 214 Q120 232 74 214Z" fill="#4d7c0f"/>
    <path d="M88 206 Q86 142 120 134 Q154 142 152 206 Q120 218 88 206Z" fill="#65a30d"/>
    <circle cx="120" cy="88" r="42" fill="#84cc16"/>
    <path d="M84 64 Q58 34 40 44 Q58 76 80 84Z" fill="#365314"/><path d="M156 64 Q182 34 200 44 Q182 76 160 84Z" fill="#365314"/>
    <path d="M104 50 q4 -26 22 -34 q2 24 -12 38Z" fill="#a3e635"/>
    <circle cx="104" cy="86" r="7" fill="#10231c"/><circle cx="137" cy="86" r="7" fill="#10231c"/>
    <path d="M92 106 Q120 128 150 104 L140 122 L128 108 L116 124 L104 108Z" fill="#fff"/>
    <path d="M76 150 Q40 168 30 202 M164 150 Q202 140 214 108" stroke="#4d7c0f" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M214 108 l16 -34 l8 38Z" fill="#d9f99d"/>
    <circle cx="120" cy="168" r="13" fill="#7e22ce"/><circle cx="116" cy="163" r="4" fill="#e9d5ff"/>`,
  wasp: `<ellipse cx="120" cy="262" rx="66" ry="11" fill="rgba(0,0,0,.3)"/>
    <ellipse cx="66" cy="96" rx="58" ry="24" fill="rgba(191,232,221,.75)" transform="rotate(-28 66 96)"/>
    <ellipse cx="176" cy="92" rx="58" ry="24" fill="rgba(191,232,221,.65)" transform="rotate(26 176 92)"/>
    <path d="M92 196 L70 248 M118 208 L112 256 M148 196 L172 244" stroke="#713f12" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="120" cy="168" rx="52" ry="66" fill="#f59e0b"/>
    <path d="M72 146 Q120 164 168 146 L166 172 Q120 190 74 172Z" fill="#292524"/>
    <path d="M78 196 Q120 212 162 196 L152 222 Q120 234 88 222Z" fill="#292524"/>
    <path d="M104 232 L120 268 L136 232Z" fill="#e7e5e4"/>
    <circle cx="120" cy="96" r="36" fill="#fbbf24"/>
    <ellipse cx="104" cy="94" rx="12" ry="16" fill="#10231c"/><ellipse cx="137" cy="94" rx="12" ry="16" fill="#10231c"/>
    <circle cx="108" cy="88" r="4" fill="#fff"/><circle cx="141" cy="88" r="4" fill="#fff"/>
    <path d="M106 122 Q120 114 134 122" stroke="#713f12" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M102 64 q-18 -28 -42 -30 M138 64 q18 -28 42 -30" stroke="#713f12" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  brute: `<ellipse cx="120" cy="264" rx="88" ry="13" fill="rgba(0,0,0,.4)"/>
    <path d="M76 222 L68 262 M164 222 L174 262" stroke="#3f3f46" stroke-width="24" stroke-linecap="round"/>
    <path d="M44 226 Q30 110 120 96 Q210 110 196 226 Q120 252 44 226Z" fill="#57534e"/>
    <path d="M62 216 Q58 128 120 116 Q182 128 178 216 Q120 234 62 216Z" fill="#78716c"/>
    <circle cx="84" cy="150" r="22" fill="#65a30d" opacity=".8"/><circle cx="158" cy="132" r="17" fill="#84cc16" opacity=".75"/>
    <circle cx="146" cy="196" r="24" fill="#4d7c0f" opacity=".7"/><circle cx="80" cy="202" r="14" fill="#a3e635" opacity=".7"/>
    <path d="M48 150 Q14 176 22 220 M192 150 Q228 172 218 218" stroke="#57534e" stroke-width="26" fill="none" stroke-linecap="round"/>
    <circle cx="24" cy="226" r="19" fill="#44403c"/><circle cx="216" cy="224" r="19" fill="#44403c"/>
    <circle cx="102" cy="158" r="8" fill="#fde68a"/><circle cx="140" cy="158" r="8" fill="#fde68a"/>
    <circle cx="102" cy="159" r="4" fill="#10231c"/><circle cx="140" cy="159" r="4" fill="#10231c"/>
    <path d="M94 192 Q120 178 148 192 L138 206 L126 194 L112 208 L102 194Z" fill="#e7e5e4"/>
    <path d="M84 104 q6 -30 30 -40 q4 28 -14 44Z" fill="#84cc16"/><path d="M140 100 q20 -24 42 -20 q-10 26 -34 30Z" fill="#65a30d"/>`,
  bat: `<ellipse cx="120" cy="262" rx="72" ry="11" fill="rgba(0,0,0,.35)"/>
    <path d="M92 140 Q30 96 8 150 Q34 158 30 190 Q62 176 76 204 Q88 168 92 140Z" fill="#4c1d95"/>
    <path d="M148 140 Q210 96 232 150 Q206 158 210 190 Q178 176 164 204 Q152 168 148 140Z" fill="#4c1d95"/>
    <ellipse cx="120" cy="178" rx="50" ry="64" fill="#6d28d9"/>
    <ellipse cx="120" cy="196" rx="34" ry="42" fill="#8b5cf6"/>
    <circle cx="120" cy="108" r="38" fill="#7c3aed"/>
    <path d="M92 84 L80 40 L112 66Z" fill="#5b21b6"/><path d="M148 84 L160 40 L128 66Z" fill="#5b21b6"/>
    <path d="M94 78 L88 54 L104 68Z" fill="#f9a8d4"/><path d="M146 78 L152 54 L136 68Z" fill="#f9a8d4"/>
    <circle cx="104" cy="106" r="9" fill="#fde68a"/><circle cx="136" cy="106" r="9" fill="#fde68a"/>
    <circle cx="104" cy="107" r="4.5" fill="#10231c"/><circle cx="136" cy="107" r="4.5" fill="#10231c"/>
    <path d="M98 130 Q120 146 142 130 L134 148 L124 134 L114 150 L106 134Z" fill="#fff"/>
    <circle cx="120" cy="188" r="17" fill="#f2b544"/><circle cx="120" cy="188" r="10" fill="#ffe9a8"/>
    <path d="M100 238 l-6 22 M140 238 l6 22" stroke="#4c1d95" stroke-width="10" stroke-linecap="round"/>`,
  tortoise: `<ellipse cx="120" cy="264" rx="92" ry="13" fill="rgba(0,0,0,.4)"/>
    <path d="M58 228 L48 262 M182 228 L194 262" stroke="#7c2d12" stroke-width="22" stroke-linecap="round"/>
    <path d="M22 224 Q26 108 120 100 Q214 108 218 224 Q120 250 22 224Z" fill="#9a3412"/>
    <path d="M42 216 Q48 126 120 118 Q192 126 198 216 Q120 236 42 216Z" fill="#c2410c"/>
    <path d="M78 128 L104 168 L78 210 L50 168Z M162 128 L190 168 L162 210 L136 168Z M120 118 L146 168 L120 220 L94 168Z" fill="#ea580c" stroke="#7c2d12" stroke-width="5"/>
    <path d="M104 168 q16 -22 32 0 q-16 14 -32 0Z" fill="#fde68a"/>
    <circle cx="120" cy="88" r="30" fill="#b45309"/>
    <circle cx="108" cy="86" r="6" fill="#10231c"/><circle cx="133" cy="86" r="6" fill="#10231c"/>
    <path d="M104 106 Q120 98 137 106" stroke="#451a03" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M98 64 q22 -20 44 0 l-8 -22 q-14 -8 -28 0Z" fill="#78350f"/>
    <path d="M60 108 q-6 -28 14 -42 q10 24 -2 44Z" fill="#f59e0b" opacity=".9"/>
    <path d="M182 108 q8 -28 -10 -44 q-12 24 0 46Z" fill="#f59e0b" opacity=".9"/>`,
  moth: `<ellipse cx="120" cy="262" rx="70" ry="11" fill="rgba(0,0,0,.35)"/>
    <ellipse cx="58" cy="150" rx="54" ry="86" fill="#312e4b" transform="rotate(24 58 150)"/>
    <ellipse cx="182" cy="150" rx="54" ry="86" fill="#312e4b" transform="rotate(-24 182 150)"/>
    <ellipse cx="64" cy="146" rx="34" ry="58" fill="#4c4370" transform="rotate(24 64 146)"/>
    <ellipse cx="176" cy="146" rx="34" ry="58" fill="#4c4370" transform="rotate(-24 176 146)"/>
    <circle cx="58" cy="128" r="15" fill="#e9d5ff"/><circle cx="58" cy="128" r="8" fill="#312e4b"/>
    <circle cx="182" cy="128" r="15" fill="#e9d5ff"/><circle cx="182" cy="128" r="8" fill="#312e4b"/>
    <ellipse cx="120" cy="182" rx="36" ry="66" fill="#1f1b33"/>
    <path d="M92 150 Q120 164 148 150 M90 184 Q120 198 150 184 M94 216 Q120 228 146 216" stroke="#8b6cc9" stroke-width="6" fill="none"/>
    <circle cx="120" cy="104" r="32" fill="#2a2444"/>
    <circle cx="107" cy="102" r="8" fill="#f9a8d4"/><circle cx="133" cy="102" r="8" fill="#f9a8d4"/>
    <circle cx="107" cy="103" r="4" fill="#10231c"/><circle cx="133" cy="103" r="4" fill="#10231c"/>
    <path d="M104 78 q-22 -34 -52 -36 M136 78 q22 -34 52 -36" stroke="#8b6cc9" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="42" r="7" fill="#e9d5ff"/><circle cx="190" cy="42" r="7" fill="#e9d5ff"/>`,
  boss: `<ellipse cx="120" cy="266" rx="94" ry="13" fill="rgba(0,0,0,.45)"/>
    <path d="M70 250 Q60 170 84 120 M170 250 Q182 168 156 118" stroke="#3f6212" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M58 256 Q66 128 120 112 Q174 128 182 256 Q120 274 58 256Z" fill="#365314"/>
    <path d="M78 250 Q82 142 120 130 Q158 142 162 250 Q120 262 78 250Z" fill="#4d7c0f"/>
    <path d="M120 130 L104 252 L120 238 L136 252Z" fill="#7e22ce" opacity=".85"/>
    <circle cx="120" cy="84" r="40" fill="#d9f99d"/>
    <path d="M80 78 Q84 30 120 26 Q156 30 160 78 Q144 52 120 54 Q96 52 80 78Z" fill="#365314"/>
    <path d="M86 40 l10 -30 l14 24 l12 -34 l12 34 l14 -24 l10 30 q-36 -14 -72 0Z" fill="#f2b544"/>
    <circle cx="104" cy="84" r="6" fill="#3b0764"/><circle cx="136" cy="84" r="6" fill="#3b0764"/>
    <path d="M104 106 Q120 98 137 106" stroke="#7e22ce" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="90" cy="98" r="8" fill="rgba(239,111,92,.6)"/><circle cx="150" cy="98" r="8" fill="rgba(239,111,92,.6)"/>
    <path d="M70 150 Q26 160 14 204 M170 150 Q216 142 228 98" stroke="#365314" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M14 204 q-8 22 8 34 M228 98 q20 -12 24 -34" stroke="#4d7c0f" stroke-width="10" fill="none" stroke-linecap="round"/>
    <g fill="#e7e5e4"><path d="M44 190 l-18 8 l16 8Z"/><path d="M52 224 l-18 6 l15 10Z"/><path d="M196 176 l18 4 l-14 12Z"/><path d="M204 140 l18 0 l-12 14Z"/></g>
    <circle cx="92" cy="176" r="14" fill="#db2777"/><circle cx="150" cy="196" r="17" fill="#db2777"/>
    <circle cx="92" cy="176" r="6" fill="#fbcfe8"/><circle cx="150" cy="196" r="7" fill="#fbcfe8"/>
    <path d="M84 222 q36 18 72 0" stroke="#a3e635" stroke-width="7" fill="none"/>`,
};

export function enemySvg(kind) {
  return `<svg viewBox="0 0 240 280" role="img" aria-label="${kind}">${ENEMY_ART[kind] || ENEMY_ART.aphid}</svg>`;
}

export function titleArtSvg() {
  return `<svg viewBox="0 0 900 320" role="img" aria-label="A floating glass greenhouse above the clouds">
    <circle cx="742" cy="74" r="86" fill="rgba(255,209,102,.35)"/><circle cx="742" cy="74" r="48" fill="#ffe9a8"/>
    <path d="M170 292 L196 150 Q450 6 704 150 L730 292Z" fill="rgba(191,232,221,.16)" stroke="rgba(255,209,102,.8)" stroke-width="6"/>
    <path d="M450 42 L450 292 M300 96 L282 292 M600 96 L618 292 M196 190 L704 190" stroke="rgba(191,232,221,.5)" stroke-width="5"/>
    <path d="M410 292 L410 214 Q450 186 490 214 L490 292Z" fill="#0d3b3a" stroke="#f2b544" stroke-width="5"/>
    <circle cx="450" cy="176" r="26" fill="#57b47e"/>
    <path d="M450 202 q-34 -44 -78 -40 q22 42 64 48Z M450 202 q34 -44 78 -40 q-22 42 -64 48Z" fill="#2e7d5b"/>
    <path d="M250 292 q-16 -74 26 -108 q34 40 16 108Z M640 292 q16 -84 -30 -118 q-36 46 -14 118Z" fill="#1d6a4a"/>
    <circle cx="330" cy="238" r="17" fill="#ef6f5c"/><circle cx="566" cy="226" r="20" fill="#db2777"/><circle cx="506" cy="258" r="13" fill="#f2b544"/>
    <path d="M120 292 Q450 330 780 292 L716 320 L184 320Z" fill="#14524a"/>
    <path d="M60 306 q60 -26 120 0 q60 24 120 0 M600 308 q60 -26 120 0 q50 20 110 2" stroke="rgba(191,232,221,.75)" stroke-width="9" fill="none" stroke-linecap="round"/>
    <g transform="translate(128 120) scale(.62)">${''}<path d="M0 90 Q60 10 120 90 Q60 66 0 90Z" fill="#8b6cc9"/><circle cx="60" cy="76" r="16" fill="#312e4b"/></g>
    <g transform="translate(700 150) scale(.55)"><path d="M0 90 Q60 10 120 90 Q60 66 0 90Z" fill="#f59e0b"/><circle cx="60" cy="76" r="16" fill="#713f12"/></g>
  </svg>`;
}

const CARD_GLYPHS = {
  shears: '✂', bark: '♣', seed: '✦', sun: '☀', bramble: '✜', pollen: '❋', leaf: '♧',
  roots: '♜', thorn: '†', amber: '◆', shard: '◇', sprout: '♧', wilt: '🍂', rain: '☂',
  bee: '🐝', mirror: '◐', compost: '♻', berry: '●', beam: '☀', petal: '❀', vine: '∿',
  moon: '☾', storm: '✺', slam: '⬇', fig: '◍', bloom: '❀', dew: '💧', ironwood: '♠',
  swarm: '🐝', canopy: '☂',
};

export function cardArtSvg(card) {
  const glyph = CARD_GLYPHS[card.icon] || '✿';
  return `<svg viewBox="0 0 160 84" aria-hidden="true">
    <circle cx="128" cy="16" r="22" fill="rgba(255,255,255,.28)"/>
    <path d="M0 84 Q40 48 80 66 Q120 84 160 54 L160 84Z" fill="rgba(0,0,0,.28)"/>
    <path d="M8 84 Q14 44 40 30 M152 84 Q146 40 118 26" stroke="rgba(255,255,255,.5)" stroke-width="4" fill="none"/>
    <circle cx="30" cy="24" r="5" fill="rgba(255,233,168,.9)"/><circle cx="52" cy="12" r="3.5" fill="rgba(255,233,168,.8)"/>
    <text x="80" y="62" text-anchor="middle" font-size="46" fill="#fff8e6" style="text-shadow:0 2px 4px #000">${glyph}</text>
  </svg>`;
}

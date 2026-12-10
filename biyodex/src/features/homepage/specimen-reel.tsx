export function SpecimenReel() {
  return <section className="specimen-reel" aria-label="Looping cinematic Sambong specimen visualization">
    <div className="specimen-reel-photo" aria-hidden="true" />
    <div className="specimen-reel-grid" aria-hidden="true" />
    <div className="specimen-reel-vignette" aria-hidden="true" />
    <div className="specimen-reel-header"><span><i /> BIODIVERSITY / FIELD REEL</span><span>12 SEC · LOOP</span></div>
    <div className="specimen-orbit" aria-hidden="true">
      <span className="specimen-orbit-ring specimen-orbit-ring-outer" />
      <span className="specimen-orbit-ring specimen-orbit-ring-inner" />
      <span className="specimen-orbit-crosshair specimen-crosshair-x" />
      <span className="specimen-orbit-crosshair specimen-crosshair-y" />
      <svg className="specimen-hologram-leaf" viewBox="0 0 240 300" fill="none">
        <defs><linearGradient id="leaf-glow" x1="37" y1="255" x2="204" y2="41" gradientUnits="userSpaceOnUse"><stop stopColor="#00c878"/><stop offset=".55" stopColor="#b5ff55"/><stop offset="1" stopColor="#65e8ba"/></linearGradient></defs>
        <path className="leaf-outline" pathLength="1" d="M119 269C53 236 20 174 40 113 59 56 121 32 203 28c-2 87-21 149-70 191-4 17-7 33-8 50Z" stroke="url(#leaf-glow)" strokeWidth="1.5"/>
        <path className="leaf-vein" pathLength="260" d="M119 267C116 196 111 116 202 30M117 230 57 164m61 27 82-24m-84-17L68 108m52 40 72-46m-74 17-11-71m15 201 31-47m-36 18-37-29" stroke="url(#leaf-glow)" strokeWidth="1"/>
        <path className="leaf-scan-detail" d="M40 113c38 13 72 16 103 12 23-3 43-10 60-20" stroke="#b5ff55" strokeWidth=".75" strokeDasharray="2 5"/>
        <circle className="leaf-node" cx="119" cy="267" r="3" fill="#b5ff55"/>
      </svg>
      <span className="specimen-orbit-point" />
      <span className="specimen-orbit-point specimen-orbit-point-two" />
    </div>
    <span className="specimen-reel-scan" aria-hidden="true" />
    <span className="specimen-reel-particle specimen-reel-particle-one" aria-hidden="true" />
    <span className="specimen-reel-particle specimen-reel-particle-two" aria-hidden="true" />
    <div className="specimen-reel-corner specimen-reel-corner-tl" aria-hidden="true" />
    <div className="specimen-reel-corner specimen-reel-corner-tr" aria-hidden="true" />
    <div className="specimen-reel-corner specimen-reel-corner-bl" aria-hidden="true" />
    <div className="specimen-reel-corner specimen-reel-corner-br" aria-hidden="true" />
    <div className="specimen-reel-caption"><div><span>SPECIMEN 001 / LEAF MORPHOLOGY</span><strong>SAMBONG</strong><i>Blumea balsamifera</i></div><span className="reel-signal"><i /> SIGNAL LOCKED</span></div>
    <a className="specimen-reel-credit" href="https://commons.wikimedia.org/wiki/File:Blumea_balsamifera_(3).JPG" target="_blank" rel="noreferrer">PHOTO: PRENN · CC BY-SA 3.0 ↗</a>
  </section>;
}

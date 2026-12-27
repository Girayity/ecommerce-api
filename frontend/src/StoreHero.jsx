import { useId } from "react";

export default function StoreHero({ onExplore }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return <section className="store-hero">
    <div className="hero-text">
      <div className="hero-eyebrow"><span/> MERCEK STORE SEÇKİSİ</div>
      <h1>Masaüstüne yeni<br/>bir dokunuş.</h1>
      <p>Klavye, ses ve görüntü ekipmanlarıyla çalışma alanını tamamla.</p>
      <button className="hero-button" onClick={onExplore}>Kataloğu keşfet <span aria-hidden="true">↗</span></button>
    </div>
    <svg className="hero-art" viewBox="0 0 520 300" aria-hidden="true">
      <defs>
        <linearGradient id={id + "screen"} x2="1" y2="1"><stop stopColor="#b8b8ff"/><stop offset="1" stopColor="#6f71d8"/></linearGradient>
        <linearGradient id={id + "frame"} x2="1" y2="1"><stop stopColor="#515a7c"/><stop offset="1" stopColor="#262d48"/></linearGradient>
        <pattern id={id + "grid"} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#8683d2" strokeOpacity=".2"/></pattern>
      </defs>
      <rect width="520" height="300" fill={`url(#${id}grid)`}/>
      <circle cx="339" cy="124" r="108" fill="#c9c4fa"/>
      <circle cx="339" cy="124" r="91" fill="none" stroke="#fff" strokeOpacity=".55"/>
      <ellipse cx="288" cy="260" rx="205" ry="16" fill="#7772b5" opacity=".18"/>
      <path d="M273 181h25l7 42h-40z" fill="#464e70"/>
      <path d="M241 224q42-12 84 0l3 7h-90z" fill="#3b435f"/>
      <g transform="rotate(3 287 120)">
        <rect x="144" y="35" width="286" height="164" rx="12" fill={`url(#${id}frame)`}/>
        <rect x="153" y="44" width="268" height="141" rx="5" fill={`url(#${id}screen)`}/>
        <circle cx="365" cy="75" r="22" fill="#ffab7f"/>
        <path d="M153 151q49-74 106-32t102-14 60-15v95H153z" fill="#9691e2"/>
        <path d="M153 169q70-48 136-19t132-30v65H153z" fill="#626bc0"/>
        <path d="M153 180q77-29 150-11t118-25v41H153z" fill="#454f9e"/>
        <circle cx="287" cy="192" r="2" fill="#b7bce3"/>
      </g>
      <g transform="rotate(-8 211 244)">
        <rect x="76" y="225" width="267" height="43" rx="8" fill="#434967"/>
        <rect x="76" y="220" width="267" height="43" rx="8" fill="#777da2"/>
        {Array.from({length: 3}, (_, row) => Array.from({length: 17}, (_, col) =>
          <rect key={row + "-" + col} x={84 + col * 15} y={225 + row * 11} width="12" height="8" rx="2" fill={col > 14 && row === 0 ? "#ffab7f" : "#c1c3e5"}/>
        ))}
        <rect x="143" y="257" width="95" height="4" rx="2" fill="#c1c3e5"/>
      </g>
      <g transform="rotate(24 384 240)">
        <path d="M364 238q0-25 21-27 21 2 21 27l-2 17q-4 16-19 17-15-1-19-17z" fill="#969bc0"/>
        <path d="M364 234q0-25 21-27 21 2 21 27l-2 16q-4 15-19 16-15-1-19-16z" fill="#d6d9ef"/>
        <path d="M385 208v25" stroke="#999fbe" strokeWidth="2"/>
        <rect x="381" y="213" width="8" height="15" rx="4" fill="#666e98"/>
      </g>
    </svg>
  </section>;
}

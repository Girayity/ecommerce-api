import { useId } from "react";
import { productArtType } from "./productArtType.js";

export default function ProductArt({ name }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fill = (key) => `url(#${id}${key})`;
  const type = productArtType(name);
  const art = {
    keyboard: <g transform="rotate(-8 150 95)">
      <rect x="31" y="57" width="238" height="83" rx="11" fill="#333950"/>
      <rect x="31" y="50" width="238" height="83" rx="11" fill={fill("dark")} stroke="#171c30"/>
      {Array.from({ length: 4 }, (_, row) => Array.from({ length: 15 }, (_, col) =>
        <rect key={row + "-" + col} x={39 + col * 15} y={59 + row * 14} width="12" height="11" rx="2"
          fill={row === 0 && col > 11 ? "#f68c65" : col < 2 ? "#a8a8df" : "#777e9c"} stroke="#414762" strokeWidth=".8"/>
      ))}
      <rect x="40" y="116" width="31" height="10" rx="2" fill="#a8a8df"/>
      <rect x="75" y="116" width="99" height="10" rx="2" fill="#a8a8df"/>
      <rect x="178" y="116" width="43" height="10" rx="2" fill="#777e9c"/>
      <rect x="225" y="116" width="35" height="10" rx="2" fill="#777e9c"/>
    </g>,
    mouse: <g transform="rotate(23 150 95)">
      <path d="M111 90 Q111 42 150 37 Q189 42 189 90 L186 119 Q181 148 150 151 Q119 148 114 119Z" fill="#34394e"/>
      <path d="M111 84 Q111 40 150 35 Q189 40 189 84 L185 111 Q180 139 150 142 Q120 139 115 111Z" fill={fill("light")} stroke="#9296b1"/>
      <path d="M150 36 V83 M112 85 Q150 76 188 85" stroke="#9296b1" strokeWidth="2" fill="none"/>
      <rect x="145" y="48" width="10" height="21" rx="5" fill="#555b77"/>
      <path d="M124 95 Q125 120 141 128" stroke="#fff" strokeOpacity=".65" strokeWidth="4" fill="none" strokeLinecap="round"/>
    </g>,
    monitor: <g>
      <path d="M141 119 H159 L165 142 H135Z" fill={fill("dark")}/>
      <path d="M113 145 Q150 135 187 145 L187 150 H113Z" fill="#424960"/>
      <rect x="43" y="27" width="214" height="105" rx="7" fill="#252b40"/>
      <rect x="49" y="33" width="202" height="91" rx="3" fill={fill("screen")}/>
      <circle cx="202" cy="55" r="14" fill="#ffad78"/>
      <path d="M49 109 Q83 64 125 95 T202 85 T251 70 V124 H49Z" fill="#7676cc"/>
      <path d="M49 118 Q99 98 141 112 T251 94 V124 H49Z" fill="#454e9c"/>
    </g>,
    headphones: <g transform="rotate(-9 150 95)">
      <path d="M99 104 V83 Q99 35 150 32 Q201 35 201 83 V104" fill="none" stroke="#30364e" strokeWidth="14"/>
      <path d="M100 80 Q105 39 150 38 Q195 39 200 80" fill="none" stroke="#8589bb" strokeWidth="7"/>
      <rect x="88" y="85" width="29" height="51" rx="13" fill={fill("dark")}/>
      <rect x="183" y="85" width="29" height="51" rx="13" fill={fill("dark")}/>
      <rect x="107" y="91" width="11" height="38" rx="5" fill="#9699cb"/>
      <rect x="182" y="91" width="11" height="38" rx="5" fill="#9699cb"/>
    </g>,
    microphone: <g>
      <ellipse cx="150" cy="149" rx="42" ry="8" fill="#424960"/>
      <rect x="146" y="105" width="8" height="43" rx="4" fill={fill("dark")}/>
      <path d="M119 83 V98 Q119 119 150 120 Q181 119 181 98 V83" fill="none" stroke="#525974" strokeWidth="6"/>
      <rect x="126" y="28" width="48" height="76" rx="24" fill={fill("dark")}/>
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M134 ${42 + i * 7} H166`} stroke="#9297b4" strokeWidth="2" strokeLinecap="round"/>)}
      <circle cx="150" cy="94" r="3" fill="#ff9866"/>
    </g>,
    stand: <g>
      <path d="M78 132 L182 132 L220 146 L107 151Z" fill="#727b98"/>
      <path d="M119 132 L166 68 L177 71 L139 136Z" fill={fill("dark")}/>
      <path d="M66 104 L172 42 L231 60 L126 124Z" fill={fill("light")} stroke="#747e9b" strokeWidth="2"/>
      <path d="M66 104 L126 124 L126 132 L66 113Z" fill="#59627d"/>
      <path d="M126 124 L231 60 V68 L126 132Z" fill="#818aa4"/>
      <path d="M85 101 L128 115 M100 92 L143 106 M115 83 L158 97" stroke="#a4acc3" strokeWidth="3"/>
    </g>,
    cable: <g>
      <path d="M102 58 C63 77 68 133 118 139 C173 146 206 110 183 82 C159 52 112 76 113 103 C114 124 148 124 158 108"
        stroke="#424a67" strokeWidth="11" fill="none" strokeLinecap="round"/>
      <g transform="rotate(22 101 53)"><rect x="91" y="32" width="20" height="34" rx="5" fill={fill("dark")}/><rect x="94" y="23" width="14" height="12" rx="3" fill="#aeb6cc"/></g>
      <g transform="rotate(38 163 98)"><rect x="153" y="79" width="20" height="30" rx="5" fill={fill("dark")}/><rect x="156" y="69" width="14" height="12" rx="3" fill="#aeb6cc"/></g>
    </g>,
    mat: <g transform="rotate(-7 150 95)">
      <path d="M41 64 L245 47 L267 126 L59 146Z" fill="#30364d"/>
      <path d="M41 60 L245 43 L267 122 L59 142Z" fill={fill("dark")} stroke="#929bc0" strokeWidth="2"/>
      <path d="M61 113 Q114 77 163 109 T252 82 M57 102 Q114 65 163 97 T249 70" fill="none" stroke="#9699de" strokeOpacity=".5" strokeWidth="2"/>
    </g>,
    wrist: <g transform="rotate(-8 150 95)">
      <rect x="41" y="79" width="218" height="39" rx="15" fill="#30364d"/>
      <rect x="41" y="74" width="218" height="39" rx="15" fill={fill("dark")}/>
      <path d="M57 82 H241" stroke="#9098ba" strokeWidth="2" strokeLinecap="round"/>
    </g>,
    bag: <g transform="rotate(-7 150 95)">
      <path d="M118 57 V45 Q118 35 132 35 H167 Q181 35 181 45 V57" fill="none" stroke="#404761" strokeWidth="8"/>
      <rect x="62" y="54" width="176" height="89" rx="16" fill="#30364d"/>
      <rect x="62" y="49" width="176" height="89" rx="16" fill={fill("dark")}/>
      <path d="M72 73 H228 M80 112 H220" stroke="#929abb" strokeWidth="2"/>
      <rect x="205" y="69" width="10" height="8" rx="2" fill="#ffad78"/>
    </g>,
    webcam: <g>
      <path d="M130 108 L124 139 Q150 150 176 139 L169 108Z" fill={fill("dark")}/>
      <rect x="77" y="56" width="146" height="60" rx="23" fill={fill("dark")} stroke="#30364d" strokeWidth="2"/>
      <circle cx="150" cy="86" r="25" fill="#252b42" stroke="#949cc0" strokeWidth="3"/>
      <circle cx="150" cy="86" r="15" fill={fill("screen")}/>
      <circle cx="145" cy="81" r="5" fill="#d6d9ff"/>
      <circle cx="200" cy="86" r="3" fill="#ffad78"/>
    </g>,
    speaker: <g>
      {[75, 164].map((x) => <g key={x}>
        <rect x={x} y="37" width="62" height="109" rx="12" fill={fill("dark")} stroke="#30364d"/>
        <circle cx={x + 31} cy="65" r="13" fill="#252b42" stroke="#8992ba" strokeWidth="3"/>
        <circle cx={x + 31} cy="109" r="24" fill="#30364d" stroke="#8992ba" strokeWidth="3"/>
        <circle cx={x + 31} cy="109" r="10" fill="#727ba1"/>
      </g>)}
    </g>,
    earbuds: <g>
      <rect x="91" y="89" width="118" height="58" rx="23" fill={fill("light")} stroke="#9299bb"/>
      <path d="M95 109 Q150 123 205 109" fill="none" stroke="#9299bb" strokeWidth="2"/>
      {[116, 167].map((x) => <g key={x} transform={`rotate(-15 ${x} 67)`}>
        <rect x={x} y="62" width="13" height="32" rx="6" fill={fill("light")}/>
        <ellipse cx={x + 4} cy="60" rx="13" ry="15" fill={fill("light")}/>
        <circle cx={x - 2} cy="58" r="4" fill="#555d7c"/>
      </g>)}
    </g>,
    mixer: <g transform="rotate(-7 150 95)">
      <rect x="65" y="55" width="170" height="92" rx="10" fill="#30364d"/>
      <rect x="65" y="49" width="170" height="92" rx="10" fill={fill("dark")}/>
      {[91, 130, 169, 208].map((x) => <g key={x}>
        <circle cx={x} cy="76" r="12" fill="#292f48" stroke="#a4abd1" strokeWidth="2"/>
        <path d={`M${x} 65v7`} stroke="#ffad78" strokeWidth="2"/>
        <rect x={x - 3} y="98" width="6" height="31" rx="3" fill="#292f48"/>
        <rect x={x - 8} y="105" width="16" height="8" rx="3" fill="#b9bde5"/>
      </g>)}
    </g>,
    hub: <g transform="rotate(-10 150 95)">
      <path d="M201 71 Q240 65 250 44" stroke="#505976" strokeWidth="7" fill="none" strokeLinecap="round"/>
      <rect x="236" y="31" width="25" height="15" rx="5" fill={fill("light")}/>
      <rect x="50" y="71" width="160" height="58" rx="12" fill="#3c435e"/>
      <rect x="50" y="64" width="160" height="58" rx="12" fill={fill("light")}/>
      {[68, 100, 132, 164].map((x) => <rect key={x} x={x} y="105" width="23" height="10" rx="2" fill="#414964"/>)}
      <circle cx="194" cy="109" r="3" fill="#ff9866"/>
    </g>,
    lamp: <g>
      <ellipse cx="126" cy="148" rx="45" ry="9" fill="#414964"/>
      <path d="M126 144 L139 85 L110 48" fill="none" stroke="#505976" strokeWidth="10" strokeLinecap="round"/>
      <circle cx="139" cy="85" r="8" fill="#929bc0"/>
      <path d="M105 41 Q123 28 143 42 L170 65 L111 76Z" fill={fill("dark")}/>
      <path d="M111 76 L170 65" stroke="#ffbd82" strokeWidth="5" strokeLinecap="round"/>
      <path d="M118 82 L158 73 L176 110 L105 123Z" fill="#ffc78d" opacity=".25"/>
    </g>,
    storage: <g transform="rotate(-12 150 95)">
      <rect x="83" y="50" width="134" height="100" rx="19" fill="#343a55"/>
      <rect x="83" y="44" width="134" height="100" rx="19" fill={fill("dark")} stroke="#929bc0"/>
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${99 + i * 18} 60v62`} stroke="#858eb4" strokeWidth="2" opacity=".5"/>)}
      <circle cx="194" cy="129" r="3" fill="#ffad78"/>
    </g>,
    box: <g>
      <path d="M105 69 L151 46 L197 69 L151 94Z" fill="#a5a5e4"/>
      <path d="M105 69 V117 L151 141 V94Z" fill="#777cbd"/>
      <path d="M151 94 L197 69 V117 L151 141Z" fill="#545c99"/>
      <path d="M129 57 L175 82 V96 L165 101 V87 L119 62Z" fill="#d1d1f2"/>
    </g>,
  };
  return <svg className="product-illustration" viewBox="0 0 300 190" aria-hidden="true">
    <defs>
      <linearGradient id={id + "dark"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7881a5"/><stop offset=".55" stopColor="#444b69"/><stop offset="1" stopColor="#252b42"/></linearGradient>
      <linearGradient id={id + "light"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f8f8ff"/><stop offset=".55" stopColor="#c9cce4"/><stop offset="1" stopColor="#9ba2c3"/></linearGradient>
      <linearGradient id={id + "screen"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a6b7f6"/><stop offset="1" stopColor="#7776d3"/></linearGradient>
    </defs>
    <ellipse cx="150" cy="155" rx="91" ry="9" fill="#34365a" opacity=".12"/>
    {art[type]}
  </svg>;
}

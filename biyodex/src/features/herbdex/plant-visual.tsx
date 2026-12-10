type PlantVisualProps = { slug: string; name: string; variant?: "card" | "detail" };
type Leaf = { x: number; y: number; rotate: number; scale?: number; round?: boolean };

const motifs: Record<string, { stem: string; leaves: Leaf[]; accent?: string }> = {
  akapulko: { stem: "M100 151 C96 119 100 83 103 43 M100 111 C79 99 68 81 62 60 M100 96 C121 83 130 65 136 46 M99 130 C78 122 67 108 57 91 M101 124 C123 112 138 96 145 77", leaves: [{x:58,y:57,rotate:-35},{x:73,y:75,rotate:-25},{x:58,y:89,rotate:-48},{x:78,y:104,rotate:-34},{x:136,y:43,rotate:34},{x:122,y:62,rotate:26},{x:145,y:75,rotate:40},{x:123,y:93,rotate:33},{x:57,y:91,rotate:-45}] },
  ampalaya: { stem: "M53 139 C85 125 66 104 100 92 C139 77 111 61 151 40 M79 113 C65 91 50 84 38 80 M115 84 C130 96 146 101 159 98 M126 70 C137 54 143 45 150 40", leaves: [{x:38,y:79,rotate:-30,round:true},{x:159,y:98,rotate:28,round:true},{x:78,y:113,rotate:-38,round:true},{x:124,y:68,rotate:37,round:true}] },
  bawang: { stem: "M100 147 C98 105 70 70 71 29 M100 147 C100 99 91 59 98 21 M101 147 C108 98 123 65 130 31 M98 146 C85 110 56 87 48 56 M103 146 C120 112 146 91 154 62", leaves: [{x:71,y:30,rotate:-13},{x:98,y:22,rotate:-4},{x:130,y:30,rotate:12},{x:48,y:57,rotate:-42},{x:154,y:62,rotate:42}] ,accent:"M72 145 Q100 171 128 145"},
  bayabas: { stem: "M101 150 C99 111 101 76 101 42 M101 111 C79 102 66 87 58 68 M101 93 C122 83 135 69 143 52 M100 129 C80 122 69 114 63 101", leaves: [{x:58,y:68,rotate:-36},{x:74,y:88,rotate:-29},{x:63,y:101,rotate:-50},{x:143,y:52,rotate:39},{x:126,y:73,rotate:31}], accent:"M99 143 C88 148 89 163 100 166 C111 164 112 148 99 143 Z"},
  lagundi: { stem: "M101 151 L101 91 M101 111 L72 78 M101 111 L130 78 M101 100 L91 56 M101 100 L114 53", leaves: [{x:70,y:75,rotate:-50},{x:132,y:75,rotate:50},{x:88,y:53,rotate:-16},{x:116,y:50,rotate:18},{x:100,y:90,rotate:0}] },
  "niyog-niyogan": { stem: "M48 148 C85 127 61 106 99 92 C137 78 113 55 153 35 M75 117 C60 99 51 88 43 70 M112 85 C131 95 143 101 161 99", leaves: [{x:43,y:69,rotate:-40},{x:75,y:116,rotate:-35},{x:112,y:85,rotate:35},{x:161,y:99,rotate:44},{x:151,y:36,rotate:31}], accent:"M148 36 C140 26 146 17 155 20 C162 12 172 20 166 29 C161 36 154 39 148 36 Z"},
  sambong: { stem: "M101 150 C100 112 97 78 101 36 M100 121 C78 108 66 90 60 68 M100 103 C122 91 135 75 142 55 M100 137 C81 126 70 114 65 99", leaves: [{x:60,y:68,rotate:-36},{x:76,y:88,rotate:-30},{x:65,y:99,rotate:-48},{x:142,y:55,rotate:34},{x:125,y:77,rotate:30}] },
  "tsaang-gubat": { stem: "M101 151 C100 111 101 78 101 39 M101 116 C81 105 72 91 65 77 M101 96 C120 86 132 73 139 58 M100 134 C81 128 72 118 67 106", leaves: [{x:65,y:77,rotate:-35,scale:.78},{x:79,y:96,rotate:-28,scale:.78},{x:67,y:106,rotate:-45,scale:.78},{x:139,y:58,rotate:35,scale:.78},{x:123,y:78,rotate:30,scale:.78}] },
  "ulasimang-bato": { stem: "M100 150 C99 115 102 82 100 48 M100 125 C79 113 66 99 58 81 M100 107 C122 97 137 83 144 66 M99 139 C81 132 71 122 65 110", leaves: [{x:58,y:81,rotate:-38,round:true},{x:77,y:101,rotate:-28,round:true},{x:65,y:110,rotate:-46,round:true},{x:144,y:66,rotate:37,round:true},{x:125,y:88,rotate:28,round:true}] },
  "yerba-buena": { stem: "M48 147 C85 133 68 111 101 98 C136 84 115 61 151 41 M78 120 C61 104 53 91 47 77 M114 93 C132 101 147 106 160 103", leaves: [{x:47,y:77,rotate:-38},{x:78,y:120,rotate:-34},{x:114,y:93,rotate:33},{x:160,y:103,rotate:42},{x:151,y:41,rotate:35}] },
};

export function PlantVisual({ slug, name, variant = "card" }: PlantVisualProps) {
  const motif = motifs[slug] ?? motifs["tsaang-gubat"];
  const id = `plant-${slug.replace(/[^a-z0-9]/gi, "")}`;
  return <div className={`plant-visual plant-visual-${variant}`}>
    <svg viewBox="0 0 200 190" role="img" aria-label={`Illustrative botanical schematic for ${name}; not a specimen photograph`}>
      <defs>
        <radialGradient id={`${id}-glow`}><stop stopColor="#15db8d" stopOpacity=".2"/><stop offset="1" stopColor="#15db8d" stopOpacity="0"/></radialGradient>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>
      </defs>
      <circle cx="100" cy="95" r="76" fill={`url(#${id}-glow)`}/>
      <circle cx="100" cy="95" r="69" fill="none" stroke="#286345" strokeDasharray="2 5" opacity=".7"/>
      <path d="M100 18V172M24 95H176" stroke="#204b35" strokeWidth=".7" opacity=".7"/>
      <path d={motif.stem} fill="none" stroke="#00e89a" strokeWidth="7" strokeLinecap="round" opacity=".12" filter={`url(#${id}-soft)`}/>
      <path d={motif.stem} fill="none" stroke="#54e9a7" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/>
      {motif.leaves.map((leaf, index) => <g key={index} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rotate}) scale(${leaf.scale ?? 1})`}>
        {leaf.round ? <path d="M0 0 C-7 -5 -11 -16 -2 -22 C2 -28 10 -21 10 -12 C10 -5 5 -1 0 0Z" fill="#0d3927" stroke="#61eab0" strokeWidth="1.4"/> : <path d="M0 0 C-8 -8 -8 -18 0 -25 C9 -18 9 -8 0 0Z" fill="#0d3927" stroke="#61eab0" strokeWidth="1.4"/>}
        <path d="M0 -2V-21" stroke="#35ae78" strokeWidth=".8"/>
      </g>)}
      {motif.accent && <path d={motif.accent} fill="#b0f76b" fillOpacity=".18" stroke="#b0f76b" strokeWidth="1.3"/>}
      <circle cx="100" cy="95" r="3" fill="#bcff72"/>
    </svg>
    <span className="plant-visual-caption">BOTANICAL SCHEMATIC · NOT TO SCALE</span>
  </div>;
}

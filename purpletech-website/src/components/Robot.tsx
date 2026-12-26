export type Hat = 'none' | 'cap' | 'doctor' | 'head-set' | 'officer' | 'helmet'
export type Pose = 'wave' | 'lift' | 'stand'

// The two dark colours change where they would vanish into the background; see `.world` in styles.css.
const night = 'var(--art-night, #0b1c45)', blue = 'var(--art-blue, #1d56d8)', gold = '#f7b84f', amber = '#e08a24', ice = '#cfdffb'
const limb = { fill: 'none', stroke: blue, strokeWidth: 34, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const hats: Record<Hat, React.ReactNode> = {
  none: <><path d="M200 92V52" stroke={night} strokeWidth="9" strokeLinecap="round" /><circle cx="200" cy="42" r="19" fill={gold} /></>,
  cap: <><path d="M138 84v30q62 26 124 0V84z" fill={blue} /><path d="M200 26 330 76 200 126 70 76z" fill={night} /><path d="M200 76 296 92v52" fill="none" stroke={gold} strokeWidth="7" strokeLinecap="round" /><path d="m296 138-14 40h28z" fill={gold} /></>,
  doctor: <><path d="M98 122q102-44 204 0v24q-102-42-204 0z" fill={night} /><circle cx="200" cy="100" r="35" fill={gold} /><circle cx="200" cy="100" r="17" fill="#fff" /></>,
  'head-set': <><path d="M92 180q-6-112 108-112t108 112" fill="none" stroke={gold} strokeWidth="17" strokeLinecap="round" /><rect x="70" y="150" width="34" height="68" rx="17" fill={night} /><rect x="296" y="150" width="34" height="68" rx="17" fill={night} /><path d="M313 216q0 50-62 48" fill="none" stroke={night} strokeWidth="9" strokeLinecap="round" /></>,
  officer: <><path d="M92 106q-14-58 108-66 122 8 108 66z" fill={blue} /><path d="M106 98h188v24H106z" fill={night} /><path d="M104 122h192q-14 28-96 28t-96-28z" fill={night} /><path d="m200 54 9 17 19 3-14 13 4 19-18-9-18 9 4-19-14-13 19-3z" fill={gold} /></>,
  helmet: <><path d="M104 118q2-78 96-78t96 78z" fill={blue} /><path d="M184 34h32v84h-32z" fill={night} /><rect x="86" y="108" width="228" height="20" rx="10" fill={night} /></>,
}

/** Our character: a friendly machine that does the work nobody wants to repeat. */
export const Robot = ({ hat = 'none', pose = 'wave', className }: { hat?: Hat; pose?: Pose; className?: string }) => (
  <svg className={`robot${className ? ` ${className}` : ''}`} viewBox="0 0 400 560" aria-hidden="true">
    {pose === 'lift' ? (
      <><path d="M118 350Q40 320 54 176" {...limb} /><path d="M282 350q78-30 64-174" {...limb} /><circle cx="54" cy="164" r="27" fill={amber} /><circle cx="346" cy="164" r="27" fill={amber} /></>
    ) : (
      <><path d="M118 350Q48 390 76 470" {...limb} /><circle cx="78" cy="476" r="26" fill={amber} />
        {pose === 'wave' ? <g className="robot-wave"><path d="M282 350q90-20 78-140" {...limb} /><path d="M342 178v-34M360 172v-40M378 180v-30" stroke={amber} strokeWidth="13" strokeLinecap="round" /><circle cx="360" cy="196" r="27" fill={amber} /></g>
          : <><path d="M282 350q70 40 42 120" {...limb} /><circle cx="322" cy="476" r="26" fill={amber} /></>}</>
    )}
    <path d="M122 306q78-22 156 0 26 8 28 40l16 214H78l16-214q2-32 28-40z" fill="#fff" />
    <path d="M246 299q56 4 60 47l16 214h-70q20-130-6-261z" fill={ice} />
    <rect x="136" y="372" width="128" height="84" rx="20" fill={night} />
    <path d="M152 416h24l14-24 20 44 14-20h24" fill="none" stroke={gold} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="150" cy="496" r="10" fill={blue} /><circle cx="184" cy="496" r="10" fill={gold} />
    <rect x="176" y="270" width="48" height="44" fill={night} />
    <rect x="72" y="156" width="34" height="62" rx="15" fill={blue} /><rect x="294" y="156" width="34" height="62" rx="15" fill={blue} />
    <rect x="92" y="92" width="216" height="192" rx="58" fill="#fff" />
    <path d="M250 92q58 0 58 58v76q0 58-58 58h-24q44-20 44-96t-44-96z" fill={ice} />
    <rect x="116" y="130" width="168" height="112" rx="40" fill={night} />
    <g className="robot-eyes" fill="none" stroke={gold} strokeWidth="11" strokeLinecap="round"><path d="M146 184q14-24 28 0" /><path d="M226 184q14-24 28 0" /></g>
    <path d="M182 208q18 18 36 0" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    {hats[hat]}
  </svg>
)

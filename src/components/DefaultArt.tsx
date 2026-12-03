/** 卧室默认图：窗户、床、枕头、床头柜和台灯 */
export function BedroomArt() {
  return (
    <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" className="art" aria-hidden>
      {/* 墙与地板 */}
      <rect width="200" height="150" fill="#ffeedd" />
      <rect y="108" width="200" height="42" fill="#e9c7a0" />
      <rect y="106" width="200" height="4" fill="#d9b185" />
      {/* 窗户与窗帘 */}
      <rect x="18" y="18" width="52" height="56" rx="4" fill="#fff" />
      <rect x="22" y="22" width="44" height="48" rx="2" fill="#bfe3ff" />
      <rect x="43" y="22" width="2" height="48" fill="#fff" />
      <rect x="22" y="45" width="44" height="2" fill="#fff" />
      <circle cx="33" cy="33" r="5" fill="#fff6c9" />
      <path d="M12 14h14v68c-6 0-10-4-14-8z" fill="#ffb199" />
      <path d="M74 14H60v68c6 0 10-4 14-8z" fill="#ffb199" />
      {/* 地毯 */}
      <ellipse cx="100" cy="128" rx="62" ry="10" fill="#ffd0b0" />
      {/* 床 */}
      <rect x="82" y="52" width="88" height="40" rx="6" fill="#a8744a" />
      <rect x="78" y="82" width="96" height="28" rx="6" fill="#fff" />
      <rect x="78" y="94" width="96" height="16" rx="5" fill="#ff9d7a" />
      <rect x="90" y="68" width="34" height="18" rx="8" fill="#fff" />
      <rect x="90" y="68" width="34" height="18" rx="8" fill="none" stroke="#ffd9c7" strokeWidth="2" />
      <rect x="128" y="72" width="30" height="14" rx="7" fill="#ffe4a8" />
      <rect x="82" y="108" width="6" height="10" rx="2" fill="#8a5a36" />
      <rect x="164" y="108" width="6" height="10" rx="2" fill="#8a5a36" />
      {/* 床头柜与台灯 */}
      <rect x="176" y="90" width="20" height="28" rx="3" fill="#c98f5e" />
      <rect x="179" y="98" width="14" height="2" rx="1" fill="#a8744a" />
      <rect x="179" y="106" width="14" height="2" rx="1" fill="#a8744a" />
      <rect x="184" y="82" width="4" height="8" fill="#8a5a36" />
      <path d="M177 82l6-14h6l6 14z" fill="#ffd966" />
    </svg>
  )
}

/** 物品默认图：礼物盒 */
export function GiftArt() {
  return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet" className="art" aria-hidden>
      {/* 光点 */}
      <g fill="#fff">
        <circle cx="20" cy="26" r="3" opacity=".9" />
        <circle cx="100" cy="20" r="2.5" opacity=".8" />
        <circle cx="104" cy="58" r="2" opacity=".7" />
        <path d="M14 62l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" opacity=".9" />
        <path d="M96 34l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" opacity=".9" />
      </g>
      {/* 阴影 */}
      <ellipse cx="60" cy="106" rx="34" ry="5" fill="#000" opacity=".08" />
      {/* 盒身 */}
      <rect x="26" y="54" width="68" height="50" rx="6" fill="#ff7a59" />
      <rect x="26" y="54" width="68" height="12" fill="#ff6a45" opacity=".5" />
      {/* 盒盖 */}
      <rect x="20" y="40" width="80" height="20" rx="6" fill="#ff9472" />
      {/* 丝带 */}
      <rect x="53" y="40" width="14" height="64" fill="#ffd23f" />
      <rect x="53" y="40" width="14" height="20" fill="#ffc400" opacity=".4" />
      {/* 蝴蝶结 */}
      <path d="M60 40C46 40 34 30 40 20c6-9 18-2 20 20z" fill="#ffd23f" />
      <path d="M60 40c14 0 26-10 20-20-6-9-18-2-20 20z" fill="#ffd23f" />
      <path d="M60 40C50 38 44 30 46 24" fill="none" stroke="#e8a900" strokeWidth="2" strokeLinecap="round" />
      <path d="M60 40c10-2 16-10 14-16" fill="none" stroke="#e8a900" strokeWidth="2" strokeLinecap="round" />
      <circle cx="60" cy="40" r="6" fill="#ffb800" />
    </svg>
  )
}

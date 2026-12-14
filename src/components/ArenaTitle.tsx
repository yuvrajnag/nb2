interface ArenaTitleProps {
  className?: string;
}

export function ArenaTitle({ className }: ArenaTitleProps) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 6 536 88"
      width="536"
      height="88"
      role="img"
      aria-label="ARENA"
    >
      <title>ARENA</title>
      <defs>
        <linearGradient
          id="novaArenaTitleGrad"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="10"
          x2="0"
          y2="90"
        >
          <stop offset="0.00" stopColor="#ffffff" />
          <stop offset="0.30" stopColor="#fcfbff" />
          <stop offset="0.54" stopColor="#ece9fe" />
          <stop offset="0.78" stopColor="#d6d1fc" />
          <stop offset="1.00" stopColor="#beb8fa" />
        </linearGradient>
        <clipPath id="novaArenaClip">
          <rect x="0" y="6" width="536" height="88" />
        </clipPath>
      </defs>

      <g fill="url(#novaArenaTitleGrad)" fillRule="evenodd" clipPath="url(#novaArenaClip)">
        {/* A */}
        <path
          className="nova-arena-letter"
          style={{ animationDelay: '0.06s' }}
          d="M4 90L44 13Q45.5 10 49.5 10H68.5Q72.5 10 74 13L114 90H87L80 75H38L31 90ZM46 57H72L59 30Z"
        />
        {/* R */}
        <path
          className="nova-arena-letter"
          style={{ animationDelay: '0.13s' }}
          d="M119 10H188C206 10 218 20 218 35.5C218 47 210 55.5 198 59L221 90H191L170 61H146V90H119ZM146 29V43H181C188 43 192 40 192 36C192 32 188 29 181 29Z"
        />
        {/* E */}
        <path
          className="nova-arena-letter"
          style={{ animationDelay: '0.20s' }}
          d="M228 10H314L312 29H256V41H305V59H256V71H315V90H228Z"
        />
        {/* N */}
        <path
          className="nova-arena-letter"
          style={{ animationDelay: '0.27s' }}
          d="M325 10H352L399 59V10H424V90H398L351 41V90H325Z"
        />
        {/* A */}
        <path
          className="nova-arena-letter"
          style={{ animationDelay: '0.34s' }}
          d="M421 90L461 13Q462.5 10 466.5 10H485.5Q489.5 10 491 13L531 90H504L497 75H455L448 90ZM463 57H489L476 30Z"
        />
      </g>
    </svg>
  );
}

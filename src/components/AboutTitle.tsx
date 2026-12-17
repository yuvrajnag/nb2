interface AboutTitleProps {
  className?: string;
}

export function AboutTitle({ className }: AboutTitleProps) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 4 742 92"
      width="742"
      height="92"
      role="img"
      aria-label="ABOUT US"
    >
      <title>ABOUT US</title>
      <defs>
        <linearGradient
          id="novaAboutTitleGrad"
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
        <clipPath id="novaAboutClip">
          <rect x="0" y="4" width="742" height="92" />
        </clipPath>
      </defs>

      <g fill="url(#novaAboutTitleGrad)" fillRule="evenodd" clipPath="url(#novaAboutClip)">
        {/* A */}
        <path
          className="nova-about-letter"
          style={{ animationDelay: '0.05s' }}
          d="M4 90L44 13Q45.5 10 49.5 10H68.5Q72.5 10 74 13L114 90H87L80 75H38L31 90ZM46 57H72L59 30Z"
        />
        {/* B */}
        <path
          className="nova-about-letter"
          style={{ animationDelay: '0.11s' }}
          d="M120 10H186C201.5 10 211 18.2 211 31.2C211 39 206.5 44.5 199 48C209 51.6 214.5 58.8 214.5 67.2C214.5 81.5 201.5 90 184 90H120ZM146 27.2H178C182.8 27.2 185.6 29.8 185.6 33.8S182.8 40.5 178 40.5H146ZM146 56.8H180C185.5 56.8 188.4 60 188.4 64S185.5 71.2 180 71.2H146Z"
        />
        {/* O */}
        <path
          className="nova-about-letter"
          style={{ animationDelay: '0.17s' }}
          d="M270 8C300 8 322 25.5 322 50S300 92 270 92S218 74.5 218 50S240 8 270 8ZM270 28C285 28 296 37 296 50S285 72 270 72S244 63 244 50S255 28 270 28Z"
        />
        {/* U */}
        <path
          className="nova-about-letter"
          style={{ animationDelay: '0.23s' }}
          d="M329 10H356V54C356 65 362.5 71.5 375 71.5C387.5 71.5 394 65 394 54V10H421V55.5C421 78.5 403 92 375 92C347 92 329 78.5 329 55.5Z"
        />
        {/* T */}
        <path
          className="nova-about-letter"
          style={{ animationDelay: '0.29s' }}
          d="M427 10H515V29.5H484.5V90H457.5V29.5H427Z"
        />
        {/* U */}
        <path
          className="nova-about-letter"
          style={{ animationDelay: '0.37s' }}
          d="M546 10H573V54C573 65 579.5 71.5 592 71.5C604.5 71.5 611 65 611 54V10H638V55.5C638 78.5 620 92 592 92C564 92 546 78.5 546 55.5Z"
        />
        {/* S */}
        <path
          className="nova-about-letter"
          style={{ animationDelay: '0.43s' }}
          d="M691 8C714 8 730 16.5 735 31L710 36C707.5 29.5 701 26 690.5 26C680.5 26 675 29 675 33.5C675 37.8 680 39.8 696 42C722 45.5 738 52.5 738 67.5C738 83 721 92 693 92C667 92 649 82.5 645 66.5L671 61.5C673.5 69.5 681 74 693.5 74C705 74 711 70.8 711 66C711 61.5 705.5 59.2 689.5 57C664.5 53.5 648.5 46.8 648.5 32.5C648.5 17 664.5 8 691 8Z"
        />
      </g>
    </svg>
  );
}

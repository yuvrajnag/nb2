interface NovaBlazeTitleProps {
  className?: string;
}

export function NovaBlazeTitle({ className }: NovaBlazeTitleProps) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="16 32 492 184"
      width="492"
      height="184"
      role="img"
      aria-label="Nova Blaze"
    >
      <title>Nova Blaze</title>
      <defs>
        <linearGradient
          id="novaBlazeGradient"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="35"
          x2="0"
          y2="213"
        >
          <stop offset="0.000" stopColor="#ffffff" />
          <stop offset="0.517" stopColor="#ffffff" />
          <stop offset="0.607" stopColor="#faf8fd" />
          <stop offset="0.652" stopColor="#f7f5fd" />
          <stop offset="0.674" stopColor="#f4f3fd" />
          <stop offset="0.742" stopColor="#edecfd" />
          <stop offset="0.764" stopColor="#eae8fd" />
          <stop offset="0.787" stopColor="#e2e0fc" />
          <stop offset="0.809" stopColor="#dbd9fc" />
          <stop offset="0.831" stopColor="#d7d4fc" />
          <stop offset="0.854" stopColor="#d3d0fb" />
          <stop offset="0.921" stopColor="#cfcdfc" />
          <stop offset="0.944" stopColor="#cbcafb" />
          <stop offset="0.966" stopColor="#c7c5fb" />
          <stop offset="0.989" stopColor="#c1bdf0" />
        </linearGradient>
        <clipPath id="novaClip1">
          <rect x="0" y="30" width="525" height="87" />
        </clipPath>
        <clipPath id="novaClip2">
          <rect x="0" y="120" width="525" height="96" />
        </clipPath>
      </defs>

      <g fill="url(#novaBlazeGradient)" fillRule="evenodd">
        <g clipPath="url(#novaClip1)">
          <path
            className="nova-title-letter"
            style={{ animationDelay: '0.20s' }}
            d="M70 36H95L142 83V36H165V113H141L94 66V113H70Z"
          />
          <path
            className="nova-title-letter"
            style={{ animationDelay: '0.32s' }}
            d="M223.5 33C253 33 275 51 275 74.5S253 116 223.5 116S172 98 172 74.5S194 33 223.5 33ZM223 53C238 53 249 62 249 74.5S238 96 223 96S197 87 197 74.5S208 53 223 53Z"
          />
          <path
            className="nova-title-letter"
            style={{ animationDelay: '0.44s' }}
            d="M270 36H296L321 89L346 36H372L334 110Q332.5 113 329 113H312Q308.5 113 307 110Z"
          />
          <path
            className="nova-title-letter"
            style={{ animationDelay: '0.56s' }}
            d="M350 113L389 39Q390.5 36 394 36H412Q415.5 36 417 39L456 113H431L424 99H382L375 113ZM390 82H415L402.500 55Z"
          />
        </g>

        <g clipPath="url(#novaClip2)">
          <path
            className="nova-title-letter"
            style={{ animationDelay: '0.68s' }}
            d="M18 125H91C108 125 118 134 118 148.5C118 157 113 163 105 167C116 171 122 179 122 188C122 204 108 214 89 214H18ZM47 144H82C87 144 90 147 90 151.5S87 159 82 159H47ZM47 177H84C90 177 93 180.5 93 185S90 193 84 193H47Z"
          />
          <path
            className="nova-title-letter"
            style={{ animationDelay: '0.80s' }}
            d="M129 125H159V190H206L202 214H129Z"
          />
          <path
            className="nova-title-letter"
            style={{ animationDelay: '0.92s' }}
            d="M206 214L250 128Q251.5 125 255 125H281Q284.500 125 286 128L323 214H295L288 197H244L236 214ZM253 176H279L266 147Z"
          />
          <path
            className="nova-title-letter"
            style={{ animationDelay: '1.04s' }}
            d="M326 125H412V146L364 190H412V214H325V193L374 146H326Z"
          />
          <path
            className="nova-title-letter"
            style={{ animationDelay: '1.16s' }}
            d="M420 125H504L502 145H449V159H496V178H449V190H505V214H420Z"
          />
        </g>
      </g>
    </svg>
  );
}

import { motion } from "motion/react";
export function Art() {
  return (
    <svg className="art" viewBox="0 0 620 342" aria-hidden="true">
      <defs>
        {[
          ["top", "#efffff", "#93baff"],
          ["rim", "#47e6ff", "#4641ec"],
          ["deep", "#5fa5ff", "#2927bd"],
          ["shine", "#fcffff", "#c6dcff"],
          ["vio", "#e8d8ff", "#8f74ff"],
        ].map(([id, a, b]) => (
          <linearGradient key={id} id={id} x2="85%" y2="85%">
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <pattern id="grid" width="80" height="44" patternUnits="userSpaceOnUse">
          <path
            d="M0 22 40 0 80 22 40 44Z"
            fill="none"
            stroke="#628aea"
            opacity=".24"
          />
        </pattern>
        <radialGradient id="fade">
          <stop offset=".52" stopColor="white" />
          <stop offset="1" />
        </radialGradient>
        <mask id="mask">
          <ellipse cx="310" cy="186" rx="320" ry="160" fill="url(#fade)" />
        </mask>
        <filter id="blur" x="-60%" y="-100%" width="220%" height="300%">
          <feGaussianBlur stdDeviation="11" />
        </filter>
        <g id="slab">
          <path
            d="M-98 0v18q0 6 8 10l80 43q10 5 20 0l80-43q8-4 8-10V0Z"
            fill="url(#deep)"
            stroke="#c6f7ff"
            strokeWidth="1.5"
          />
          <path
            d="M-90-8 -10-51Q0-56 10-51L90-8Q106 0 90 8L10 51Q0 56-10 51L-90 8Q-106 0-90-8Z"
            fill="url(#top)"
            stroke="white"
            strokeWidth="2"
          />
          <path
            d="M-75 19l30 16"
            stroke="#73faff"
            strokeLinecap="round"
            strokeWidth="4"
          />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={49 + i * 11}
              cy={40 - i * 6}
              r="2.8"
              fill="#a6ffff"
            />
          ))}
        </g>
        <g id="chip">
          <ellipse
            cy="32"
            rx="64"
            ry="24"
            fill="#5551de"
            opacity=".28"
            filter="url(#blur)"
          />
          <use href="#slab" transform="scale(.61 .53)" />
        </g>
      </defs>
      <path d="M0 0H620V342H0Z" fill="url(#grid)" mask="url(#mask)" />
      {[
        "M310 195 112 86",
        "M310 195 506 87",
        "M310 195 144 286",
        "M310 195 476 286",
        "M210 226 134 184 60 224",
        "M420 216 490 177 567 219",
      ].map((d, i) => (
        <g key={i}>
          <path d={d} stroke="white" strokeWidth="7" fill="none" />
          <path
            d={d}
            stroke={i % 2 ? "#926dfc" : "#3488ff"}
            strokeWidth="2.5"
            fill="none"
          />
          <circle r="5" fill="#476afa" stroke="white" strokeWidth="2">
            <animateMotion
              path={d}
              dur={2 + i * 0.38 + "s"}
              repeatCount="indefinite"
            />
          </circle>
        </g>
      ))}
      {[
        [112, 86],
        [506, 87],
        [144, 286],
        [476, 286],
      ].map(([x, y], i) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          <use href="#chip" />
          {i % 3 === 0 ? (
            <g transform="matrix(1 .46 0 1 -26 -57)">
              <rect
                x="-3"
                y="-3"
                width="57"
                height="39"
                rx="5"
                fill="url(#shine)"
                stroke="#fff"
                strokeWidth="2"
              />
              <rect width="51" height="32" rx="3" fill="url(#deep)" />
              <path d="M7 9h20M7 15h34M7 21h13" stroke="cyan" strokeWidth="2" />
            </g>
          ) : (
            <g transform="translate(0 -26) scale(.36)">
              <use href="#slab" />
              <use href="#slab" y="-38" />
            </g>
          )}
        </g>
      ))}
      <ellipse
        cx="310"
        cy="220"
        rx="105"
        ry="44"
        filter="url(#blur)"
        fill="#4855f9"
        opacity=".42"
      />
      <g transform="translate(310 184)">
        <use href="#slab" />
        <use href="#slab" y="-29" />
        <use href="#slab" y="-58" />
        <motion.g
          animate={{ y: [0, -7, 0] }}
          transition={{ repeat: Infinity, duration: 4 }}
        >
          <path
            d="M-63-64 0-30 63-64V-135L0-102 -63-135Z"
            fill="url(#rim)"
            stroke="white"
            strokeWidth="2"
          />
          <path d="M0-30V-102L63-135V-64Z" fill="#4733cd" opacity=".43" />
          <path
            d="M-63-135 0-168 63-135 0-102Z"
            fill="url(#top)"
            stroke="white"
            strokeWidth="2"
          />
          <path
            d="M0-30V-102M-42-111V-68L-16-54M19-58L48-74V-94"
            stroke="#aaffff"
            fill="none"
            strokeWidth="2"
          />
          <path
            d="M-27-135 0-149 27-135 0-121Z"
            fill="url(#vio)"
            stroke="white"
            strokeWidth="2"
          />
        </motion.g>
      </g>
    </svg>
  );
}

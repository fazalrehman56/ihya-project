// Drawings used on the homepage. Copied from the approved design files.
import { BOTTLE_OUTLINE, BottleParts } from './Sprites.jsx';

/** Hero bottle. On load the cap closes and the water ridges draw once. */
export function HeroBottle() {
  return (
    <svg
      className="hero-art"
      role="img"
      aria-label="A large plastic bottle with a pink cap and a QR code on its label"
      viewBox="0 0 560 640"
    >
      <defs>
        <clipPath id="sun">
          <circle cx="310" cy="360" r="300" />
        </clipPath>
      </defs>
      <circle cx="310" cy="360" r="300" fill="#A5F3F5" />
      <path d="M10 360a300 300 0 0 0 600 0z" fill="#D3DC6B" />
      <path
        clipPath="url(#sun)"
        d="M10 360c50 26 100 26 150 0s100-26 150 0 100 26 150 0 100-26 150 0v60H10z"
        fill="#D3DC6B"
      />
      <g transform="rotate(12 310 400)">
        <svg x="170" y="10" width="290" height="851" viewBox="222 112 216 634" overflow="visible">
          <BottleParts capClass="hero-cap" ridgeClass="hero-ridge" />
        </svg>
      </g>
    </svg>
  );
}

export function BinScene() {
  return (
    <svg
      className="bin-art"
      role="img"
      aria-label="An overflowing street bin with bottles on the ground around it"
      viewBox="0 0 560 420"
    >
      <path d="M0 0h560v420H0z" fill="#D3DC6B" />
      <circle cx="456" cy="84" r="46" fill="#FBF7EE" />
      <path d="M0 214h64v-70h58v40h46v-92h74v122h52v-54h64v54h50v-86h62v86h90v206H0z" fill="#B3BF49" />
      <path d="M0 330h560v90H0z" fill="#012D1D" />
      <use href="#bottle" x="196" y="66" width="52" height="152" transform="rotate(-24 222 142)" />
      <use href="#bottle" x="254" y="44" width="56" height="164" transform="rotate(6 282 126)" />
      <use href="#bottle" x="314" y="72" width="52" height="152" transform="rotate(30 340 148)" />
      <path d="M186 178h196l-20 186H206z" fill="#A5F3F5" stroke="#012D1D" strokeWidth="5" />
      <path d="M176 166h216v30H176z" fill="#FBF7EE" stroke="#012D1D" strokeWidth="5" />
      <path d="M232 214l8 132M284 214v132M336 214l-8 132" stroke="#012D1D" strokeWidth="5" />
      <use href="#bottle" x="66" y="300" width="46" height="135" transform="rotate(82 89 367)" />
      <use href="#bottle" x="446" y="296" width="46" height="135" transform="rotate(-76 469 363)" />
    </svg>
  );
}

// 50 buried, 22 lost, 19 burned, 9 recycled (OECD, 2022).
const HUNDRED = [
  ...Array(50).fill('#FBF7EE'),
  ...Array(22).fill('#A5F3F5'),
  ...Array(19).fill('#6F9484'),
  ...Array(9).fill('#D3DC6B'),
];

export function HundredBottles() {
  return (
    <svg
      className="hundred-art"
      role="img"
      aria-label="One hundred bottles: 50 landfill, 22 dumped or leaked, 19 burned, 9 recycled"
      viewBox="0 0 560 626"
    >
      {HUNDRED.map((color, i) => (
        <use
          key={i}
          href="#mini"
          x={8 + (i % 10) * 56}
          y={4 + Math.floor(i / 10) * 62}
          width="40"
          height="54"
          color={color}
        />
      ))}
    </svg>
  );
}

export function Turtle() {
  return (
    <svg className="animal-art" role="img" aria-label="Sea turtle" viewBox="0 0 300 166">
      <path
        d="M104 62C84 22 58 14 40 20c4 26 22 48 48 62zM182 60c18-34 44-44 62-38-2 28-20 48-46 60zM96 116c-22 6-34 20-34 36 22 0 38-8 50-24zM192 118c20 6 30 18 30 32-20 0-34-8-44-22z"
        fill="#A5F3F5"
      />
      <path d="M206 92c26-20 62-18 68 2 4 18-34 30-66 16z" fill="#A5F3F5" />
      <circle cx="256" cy="92" r="4" fill="#012D1D" />
      <ellipse cx="146" cy="94" rx="74" ry="48" fill="#D3DC6B" />
      <path
        d="M146 66l28 16v26l-28 16-28-16V82zM146 66V46M174 82l30-12M174 108l28 14M146 124v18M118 108l-28 14M118 82L88 70"
        fill="none"
        stroke="#012D1D"
        strokeWidth="5"
      />
    </svg>
  );
}

export function Whale() {
  return (
    <svg className="animal-art" role="img" aria-label="Whale" viewBox="0 0 300 166">
      <path
        d="M22 100c10-50 66-72 122-62 48 8 74 40 108 40 10-22 28-34 46-34-4 16-10 28-22 38 12 8 18 20 18 34-20 0-34-6-44-16-24 38-68 54-124 52C62 150 16 140 22 100z"
        fill="#A5F3F5"
      />
      <path d="M24 106c40 18 96 24 150 14-14 22-40 32-68 32-50 0-82-14-82-46z" fill="#FBF7EE" />
      <path d="M128 116c-4 24 8 40 30 46 6-20 0-38-14-50z" fill="#6F9484" />
      <circle cx="62" cy="88" r="5" fill="#012D1D" />
      <path d="M92 34c-2-14-12-20-24-18M92 34c2-14 12-20 24-18" fill="none" stroke="#FBF7EE" strokeWidth="5" />
    </svg>
  );
}

export function Seabird() {
  return (
    <svg className="animal-art" role="img" aria-label="Seabird" viewBox="0 0 300 166">
      <path
        d="M118 104C92 60 54 34 14 34c22 14 28 26 30 40 14 0 20 8 22 18 14-2 26 4 34 22zM150 100c14-48 48-78 92-86-16 18-18 32-16 46-14 4-18 14-18 24-14 2-24 10-32 28z"
        fill="#FBF7EE"
      />
      <path
        d="M60 138c26-34 80-54 134-46 14-16 44-16 52 6-6 14-20 20-32 20-34 30-90 38-124 28l-46 12z"
        fill="#A5F3F5"
      />
      <path d="M244 94l40 8-40 10z" fill="#D3DC6B" />
      <circle cx="228" cy="96" r="5" fill="#012D1D" />
    </svg>
  );
}

const ground = <path d="M0 214h220" stroke="#012D1D" strokeWidth="5" />;

export function JourneyScan() {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 230">
      {ground}
      <rect x="62" y="28" width="104" height="184" rx="16" fill="#012D1D" />
      <rect x="72" y="46" width="84" height="142" rx="4" fill="#FBF7EE" />
      <path
        fill="#012D1D"
        fillRule="evenodd"
        d="M84 78h26v26H84zM92 86v10h10V86zM118 78h26v26h-26zM126 86v10h10V86zM84 112h26v26H84zM92 120v10h10v-10zM118 112h10v10h-10zM134 112h10v10h-10zM124 128h20v10h-20z"
      />
      <path className="scan-line" d="M66 108h96" stroke="#F49CB8" strokeWidth="6" />
      <circle cx="114" cy="200" r="5" fill="#FBF7EE" />
    </svg>
  );
}

export function JourneyDrop() {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 230">
      {ground}
      <use href="#bottle" x="88" y="4" width="42" height="123" transform="rotate(14 109 66)" />
      <path d="M48 98h124v114H48z" fill="#D3DC6B" stroke="#012D1D" strokeWidth="5" />
      <path d="M38 84h144v22H38z" fill="#FBF7EE" stroke="#012D1D" strokeWidth="5" />
      <path d="M68 158c14 9 24 9 40 0s26-9 44 0" fill="none" stroke="#012D1D" strokeWidth="5" />
    </svg>
  );
}

export function JourneyCollect() {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 230">
      {ground}
      <path
        d="M92 46c-6-14-10-20-4-28h44c6 8 2 14-4 28 40 20 50 58 46 104H46c-4-46 6-84 46-104z"
        fill="#FBF7EE"
        stroke="#012D1D"
        strokeWidth="5"
      />
      <path d="M88 48h44" stroke="#F49CB8" strokeWidth="9" />
      <path d="M36 152h148v14H36z" fill="#012D1D" />
      <path d="M56 166h108l12 46H44z" fill="#D3DC6B" stroke="#012D1D" strokeWidth="5" />
      <rect x="80" y="176" width="60" height="26" fill="#012D1D" />
      <text x="110" y="195" textAnchor="middle" fill="#FBF7EE" style={{ font: "700 17px 'Instrument Sans', sans-serif" }}>
        5.0 kg
      </text>
    </svg>
  );
}

export function JourneyConfirm() {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 230">
      {ground}
      <path d="M50 30h120v182H50z" fill="#FBF7EE" stroke="#012D1D" strokeWidth="5" />
      <path d="M70 58h80M70 78h56" stroke="#012D1D" strokeWidth="5" />
      <g transform="rotate(-12 114 144)">
        <g className="journey-stamp">
          <rect x="34" y="114" width="160" height="56" rx="8" fill="#F49CB8" stroke="#012D1D" strokeWidth="5" />
          <text x="114" y="151" textAnchor="middle" fill="#012D1D" style={{ font: "700 26px 'Instrument Sans', sans-serif" }}>
            Accepted
          </text>
        </g>
      </g>
    </svg>
  );
}

export function JourneyRecycle() {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 230">
      {ground}
      <path d="M58 52h104v18H58zM58 194h104v18H58z" fill="#012D1D" />
      <path d="M70 70h80v124H70z" fill="#F49CB8" stroke="#012D1D" strokeWidth="5" />
      <path
        d="M70 92l80-10M70 112l80-10M70 132l80-10M70 152l80-10M70 172l80-10M70 190l80-8"
        stroke="#012D1D"
        strokeWidth="4"
      />
      <path d="M150 164c40 0 46-34 30-56s0-52 40-46" fill="none" stroke="#012D1D" strokeWidth="5" />
    </svg>
  );
}

/** The bottle meter: a bottle filled with cyan, from 0 to 100 points. */
export function MeterBottle({ points, max = 100 }) {
  const share = Math.max(0, Math.min(1, points / max));
  const top = 736 - share * (736 - 170);
  return (
    <svg
      className="meter-art"
      role="img"
      aria-label={`A bottle filled to ${points} of ${max} points`}
      viewBox="222 112 216 634"
    >
      <defs>
        <clipPath id="meter-clip">
          <path d={BOTTLE_OUTLINE} />
        </clipPath>
      </defs>
      <rect x="288" y="118" width="84" height="46" rx="8" fill="#012D1D" />
      <path d={BOTTLE_OUTLINE} fill="#FBF7EE" />
      <path
        clipPath="url(#meter-clip)"
        d={`M226 ${top}c34 20 70 20 104 0s70-20 104 0V740H226z`}
        fill="#A5F3F5"
      />
      <path d={BOTTLE_OUTLINE} fill="none" stroke="#012D1D" strokeWidth="8" />
    </svg>
  );
}

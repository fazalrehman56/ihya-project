// Shared SVG drawings, defined once and reused with <use href="#bottle">.
export default function Sprites() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <symbol id="bottle" viewBox="222 112 216 634">
          <BottleParts />
        </symbol>
        <symbol id="mini" viewBox="0 0 40 54">
          <path
            d="M14 0h12v7H14zM15 9h10v5c0 5 9 7 9 15v20c0 3-2 5-5 5H11c-3 0-5-2-5-5V29c0-8 9-10 9-15z"
            fill="currentColor"
          />
        </symbol>
      </defs>
    </svg>
  );
}

export const BOTTLE_OUTLINE =
  'M298 164h64v36c0 34 68 58 68 130v360c0 30-18 46-44 46H274c-26 0-44-16-44-46V330c0-72 68-96 68-130z';

/** The label bottle: pink cap, cream body, green QR label, water ridges. */
export function BottleParts({ capClass, ridgeClass }) {
  return (
    <>
      <g className={capClass}>
        <rect x="288" y="118" width="84" height="46" rx="8" fill="#F49CB8" />
        <rect x="288" y="146" width="84" height="18" fill="#D9779A" />
      </g>
      <path d={BOTTLE_OUTLINE} fill="#FBF7EE" stroke="#012D1D" strokeWidth="6" />
      <path
        d="M388 262c26 20 39 40 39 68v360c0 28-16 43-41 43h-22c22-8 30-22 30-46V340c0-32-2-54-6-78z"
        fill="#CFE9E4"
      />
      <path
        className={ridgeClass}
        pathLength={ridgeClass ? 1 : undefined}
        d="M232 640c24 16 40 16 66 0s42-16 66 0 42 16 64 0"
        fill="none"
        stroke="#012D1D"
        strokeWidth="5"
      />
      <path
        className={ridgeClass}
        pathLength={ridgeClass ? 1 : undefined}
        d="M232 684c24 16 40 16 66 0s42-16 66 0 42 16 64 0"
        fill="none"
        stroke="#012D1D"
        strokeWidth="5"
      />
      <rect x="230" y="380" width="200" height="210" fill="#012D1D" />
      <path
        fill="#FBF7EE"
        fillRule="evenodd"
        d="M268 420h48v48h-48zM282 434v20h20v-20zM344 420h48v48h-48zM358 434v20h20v-20zM268 502h48v48h-48zM282 516v20h20v-20zM344 502h20v20h-20zM372 502h20v20h-20zM358 530h34v20h-34zM324 440h12v40h-12zM324 490h12v30h-12z"
      />
    </>
  );
}

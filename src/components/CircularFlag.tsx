import React, { useId } from 'react';

interface CircularFlagProps {
  countryCode: string;
  size?: number;
  className?: string;
}

/**
 * Full-bleed circular SVG flag medallions (100% vector, zero emoji fallback)
 * covering all 47 countries/regions in Airtrace's airport dictionary.
 */
export const CircularFlag: React.FC<CircularFlagProps> = ({
  countryCode,
  size = 30,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `flag-clip-${uid}`;
  const code = countryCode.toUpperCase();

  const renderArtwork = () => {
    switch (code) {
      case 'CN':
        return (
          <>
            <rect width="32" height="32" fill="#DE2910" />
            <polygon
              fill="#FFDE00"
              points="9.5,7.2 10.6,10.5 14.1,10.5 11.3,12.5 12.4,15.8 9.5,13.8 6.6,15.8 7.7,12.5 4.9,10.5 8.4,10.5"
            />
            <circle cx="16.4" cy="7.2" r="1.25" fill="#FFDE00" />
            <circle cx="18.6" cy="10.1" r="1.25" fill="#FFDE00" />
            <circle cx="18.6" cy="13.8" r="1.25" fill="#FFDE00" />
            <circle cx="16.4" cy="16.7" r="1.25" fill="#FFDE00" />
          </>
        );

      case 'HK':
        return (
          <>
            <rect width="32" height="32" fill="#DE2910" />
            <g transform="translate(16,16)" fill="#FFFFFF">
              {[0, 72, 144, 216, 288].map((deg) => (
                <g key={deg} transform={`rotate(${deg})`}>
                  <path d="M 0 -1.2 C 2.8 -3.5 4.2 -7.2 1.2 -9.4 C -1.2 -10.8 -3.6 -8.4 -2.2 -5.2 C -1.4 -3.2 -0.6 -2 0 -1.2 Z" />
                </g>
              ))}
              <circle r="1.6" fill="#DE2910" />
            </g>
          </>
        );

      case 'MO':
        return (
          <>
            <rect width="32" height="32" fill="#00785E" />
            <path d="M9,21 Q16,17 23,21" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
            <path d="M11,23.5 H21 M13,25.5 H19" stroke="#FFFFFF" strokeWidth="1" />
            <path d="M16,11.5 C18.2,14.2 18.2,17.8 16,19.2 C13.8,17.8 13.8,14.2 16,11.5 Z" fill="#FFFFFF" />
            <path d="M11.5,14.2 C14,15 15.2,17.4 14.4,19.2 C12.2,18.8 10.8,16.6 11.5,14.2 Z" fill="#FFFFFF" />
            <path d="M20.5,14.2 C18,15 16.8,17.4 17.6,19.2 C19.8,18.8 21.2,16.6 20.5,14.2 Z" fill="#FFFFFF" />
            <circle cx="16" cy="7.8" r="1.4" fill="#FFDE00" />
            <circle cx="12.2" cy="9.2" r="0.95" fill="#FFDE00" />
            <circle cx="19.8" cy="9.2" r="0.95" fill="#FFDE00" />
            <circle cx="9.2" cy="12" r="0.85" fill="#FFDE00" />
            <circle cx="22.8" cy="12" r="0.85" fill="#FFDE00" />
          </>
        );

      case 'TW':
        return (
          <>
            <rect width="32" height="32" fill="#FE0000" />
            <rect width="17" height="16" fill="#000095" />
            <g transform="translate(9.2, 8.6)">
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <polygon
                  key={deg}
                  points="0,-5.3 1.0,-2.6 -1.0,-2.6"
                  fill="#FFFFFF"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle r="2.7" fill="#000095" />
              <circle r="2.1" fill="#FFFFFF" />
            </g>
          </>
        );

      case 'JP':
        return (
          <>
            <rect width="32" height="32" fill="#F8F9FA" />
            <circle cx="16" cy="16" r="7.2" fill="#BC002D" />
          </>
        );

      case 'KR':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            <g transform="translate(16,16)">
              <circle r="6.4" fill="#CD2E3A" />
              <path
                d="M -6.4 0 A 6.4 6.4 0 0 0 6.4 0 A 3.2 3.2 0 0 0 0 0 A 3.2 3.2 0 0 1 -6.4 0 Z"
                fill="#0047A0"
              />
            </g>
            <path
              d="M5.5,8 L9.5,4 M22.5,4 L26.5,8 M5.5,24 L9.5,28 M22.5,28 L26.5,24"
              stroke="#111111"
              strokeWidth="1.6"
            />
          </>
        );

      case 'AU':
        return (
          <>
            <rect width="32" height="32" fill="#012169" />
            <g>
              <rect x="0" y="0" width="16.5" height="14.5" fill="#012169" />
              <path d="M0,0 L16.5,14.5 M16.5,0 L0,14.5" stroke="#FFFFFF" strokeWidth="2.6" />
              <path d="M0,0 L16.5,14.5 M16.5,0 L0,14.5" stroke="#C8102E" strokeWidth="1.2" />
              <path d="M8.25,0 V14.5 M0,7.25 H16.5" stroke="#FFFFFF" strokeWidth="4.2" />
              <path d="M8.25,0 V14.5 M0,7.25 H16.5" stroke="#C8102E" strokeWidth="2.3" />
            </g>
            <circle cx="8.5" cy="22.5" r="2.2" fill="#FFFFFF" />
            <circle cx="23.5" cy="8.5" r="1.3" fill="#FFFFFF" />
            <circle cx="26.8" cy="14.5" r="1.2" fill="#FFFFFF" />
            <circle cx="20.4" cy="15.2" r="1.2" fill="#FFFFFF" />
            <circle cx="23.5" cy="23.2" r="1.4" fill="#FFFFFF" />
            <circle cx="25.2" cy="18.8" r="0.85" fill="#FFFFFF" />
          </>
        );

      case 'NZ':
        return (
          <>
            <rect width="32" height="32" fill="#00247D" />
            <path d="M0,0 L15,14 M15,0 L0,14" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M7.5,0 V14 M0,7 H15" stroke="#FFFFFF" strokeWidth="3.8" />
            <path d="M7.5,0 V14 M0,7 H15" stroke="#CC142B" strokeWidth="2" />
            <circle cx="23.5" cy="9.5" r="1.4" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.6" />
            <circle cx="26.5" cy="15.2" r="1.3" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.6" />
            <circle cx="20.5" cy="15.8" r="1.3" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.6" />
            <circle cx="23.5" cy="23.2" r="1.5" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.6" />
          </>
        );

      case 'TH':
        return (
          <>
            <rect width="32" height="32" fill="#A51931" />
            <rect y="5.5" width="32" height="21" fill="#F4F5F8" />
            <rect y="10.5" width="32" height="11" fill="#2D2A4A" />
          </>
        );

      case 'MY':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            {[0, 4.6, 9.2, 13.8, 18.4, 23, 27.6].map((y) => (
              <rect key={y} y={y} width="32" height="2.3" fill="#CC0001" />
            ))}
            <rect x="0" y="0" width="17.5" height="16.2" fill="#010066" />
            <circle cx="8.6" cy="8.4" r="4.3" fill="#FFCC00" />
            <circle cx="10.1" cy="8.4" r="3.6" fill="#010066" />
            <circle cx="12.7" cy="8.4" r="2.1" fill="#FFCC00" />
          </>
        );

      case 'SG':
        return (
          <>
            <rect width="32" height="16" fill="#EF3340" />
            <rect y="16" width="32" height="16" fill="#FFFFFF" />
            <circle cx="10" cy="9" r="4.2" fill="#FFFFFF" />
            <circle cx="11.6" cy="9" r="3.6" fill="#EF3340" />
            <circle cx="14.2" cy="7.2" r="0.85" fill="#FFFFFF" />
            <circle cx="16.4" cy="8.5" r="0.85" fill="#FFFFFF" />
            <circle cx="15.7" cy="10.9" r="0.85" fill="#FFFFFF" />
            <circle cx="13.2" cy="10.9" r="0.85" fill="#FFFFFF" />
            <circle cx="12.6" cy="8.6" r="0.85" fill="#FFFFFF" />
          </>
        );

      case 'VN':
        return (
          <>
            <rect width="32" height="32" fill="#DA251D" />
            <polygon
              fill="#FFFF00"
              points="16,8.2 17.9,14 24,14 19.1,17.6 21,23.4 16,19.8 11,23.4 12.9,17.6 8,14 14.1,14"
            />
          </>
        );

      case 'ID':
        return (
          <>
            <rect width="32" height="16" fill="#CE1126" />
            <rect y="16" width="32" height="16" fill="#FFFFFF" />
          </>
        );

      case 'PH':
        return (
          <>
            <rect width="32" height="16" fill="#0038A8" />
            <rect y="16" width="32" height="16" fill="#CE1126" />
            <polygon points="0,0 16,16 0,32" fill="#FFFFFF" />
            <circle cx="6.8" cy="16" r="2.7" fill="#FCD116" />
            <circle cx="3" cy="8" r="1" fill="#FCD116" />
            <circle cx="3" cy="24" r="1" fill="#FCD116" />
            <circle cx="12.2" cy="16" r="1" fill="#FCD116" />
          </>
        );

      case 'KH':
        return (
          <>
            <rect width="32" height="32" fill="#032EA1" />
            <rect y="8" width="32" height="16" fill="#E00025" />
            <path
              d="M9.5,21 H22.5 V18.5 H20.5 V15.5 L19.2,13.5 L18,15.5 V14 L16,11 L14,14 V15.5 L12.8,13.5 L11.5,15.5 V18.5 H9.5 Z"
              fill="#FFFFFF"
            />
          </>
        );

      case 'LA':
        return (
          <>
            <rect width="32" height="32" fill="#CE1126" />
            <rect y="8" width="32" height="16" fill="#002868" />
            <circle cx="16" cy="16" r="5.3" fill="#FFFFFF" />
          </>
        );

      case 'AE':
        return (
          <>
            <rect width="32" height="10.7" fill="#00732F" />
            <rect y="10.7" width="32" height="10.6" fill="#FFFFFF" />
            <rect y="21.3" width="32" height="10.7" fill="#111111" />
            <rect width="10" height="32" fill="#FF0000" />
          </>
        );

      case 'QA':
        return (
          <>
            <rect width="32" height="32" fill="#8D1B3D" />
            <polygon
              fill="#FFFFFF"
              points="0,0 10.5,0 13.8,2.67 10.5,5.33 13.8,8 10.5,10.67 13.8,13.33 10.5,16 13.8,18.67 10.5,21.33 13.8,24 10.5,26.67 13.8,29.33 10.5,32 0,32"
            />
          </>
        );

      case 'TR':
        return (
          <>
            <rect width="32" height="32" fill="#E30A17" />
            <circle cx="13.8" cy="16" r="6.4" fill="#FFFFFF" />
            <circle cx="15.7" cy="16" r="5.2" fill="#E30A17" />
            <polygon
              fill="#FFFFFF"
              points="21.8,13.2 22.6,15.3 24.9,15.3 23.1,16.6 23.8,18.8 21.8,17.5 19.8,18.8 20.5,16.6 18.7,15.3 21,15.3"
            />
          </>
        );

      case 'IN':
        return (
          <>
            <rect width="32" height="10.7" fill="#FF9933" />
            <rect y="10.7" width="32" height="10.6" fill="#FFFFFF" />
            <rect y="21.3" width="32" height="10.7" fill="#138808" />
            <circle cx="16" cy="16" r="3.6" fill="none" stroke="#000080" strokeWidth="1" />
            <circle cx="16" cy="16" r="0.9" fill="#000080" />
          </>
        );

      case 'MV':
        return (
          <>
            <rect width="32" height="32" fill="#D21034" />
            <rect x="6" y="7" width="20" height="18" fill="#007E3A" />
            <circle cx="16.8" cy="16" r="5" fill="#FFFFFF" />
            <circle cx="18.6" cy="16" r="4.2" fill="#007E3A" />
          </>
        );

      case 'LK':
        return (
          <>
            <rect width="32" height="32" fill="#FFBE29" />
            <rect x="2.5" y="4" width="4.5" height="24" fill="#00534E" />
            <rect x="7" y="4" width="4.5" height="24" fill="#EB7400" />
            <rect x="13" y="4" width="16.5" height="24" fill="#8D153A" />
            <path d="M16.5,19.5 H25.5 L24.5,13.5 L21,12.5 L17.5,15 Z" fill="#FFBE29" />
          </>
        );

      case 'GB':
        return (
          <>
            <rect width="32" height="32" fill="#012169" />
            <path d="M0,0 L32,32 M32,0 L0,32" stroke="#FFFFFF" strokeWidth="5.2" />
            <path d="M0,0 L32,32 M32,0 L0,32" stroke="#C8102E" strokeWidth="2.4" />
            <path d="M16,0 V32 M0,16 H32" stroke="#FFFFFF" strokeWidth="8" />
            <path d="M16,0 V32 M0,16 H32" stroke="#C8102E" strokeWidth="4.6" />
          </>
        );

      case 'FR':
        return (
          <>
            <rect width="11" height="32" fill="#002395" />
            <rect x="11" width="10" height="32" fill="#FFFFFF" />
            <rect x="21" width="11" height="32" fill="#ED2939" />
          </>
        );

      case 'DE':
        return (
          <>
            <rect width="32" height="11" fill="#111111" />
            <rect y="11" width="32" height="10" fill="#DD0000" />
            <rect y="21" width="32" height="11" fill="#FFCE00" />
          </>
        );

      case 'IT':
        return (
          <>
            <rect width="11" height="32" fill="#009246" />
            <rect x="11" width="10" height="32" fill="#FFFFFF" />
            <rect x="21" width="11" height="32" fill="#CE2B37" />
          </>
        );

      case 'NL':
        return (
          <>
            <rect width="32" height="11" fill="#AE1C28" />
            <rect y="11" width="32" height="10" fill="#FFFFFF" />
            <rect y="21" width="32" height="11" fill="#21468B" />
          </>
        );

      case 'CH':
        return (
          <>
            <rect width="32" height="32" fill="#D52B1E" />
            <rect x="13" y="7" width="6" height="18" fill="#FFFFFF" />
            <rect x="7" y="13" width="18" height="6" fill="#FFFFFF" />
          </>
        );

      case 'AT':
        return (
          <>
            <rect width="32" height="10.7" fill="#ED2939" />
            <rect y="10.7" width="32" height="10.6" fill="#FFFFFF" />
            <rect y="21.3" width="32" height="10.7" fill="#ED2939" />
          </>
        );

      case 'ES':
        return (
          <>
            <rect width="32" height="8" fill="#AA151B" />
            <rect y="8" width="32" height="16" fill="#F1BF00" />
            <rect y="24" width="32" height="8" fill="#AA151B" />
            <rect x="9.5" y="12" width="4.5" height="8" rx="1.6" fill="#AA151B" />
            <rect x="10.6" y="13.2" width="2.3" height="2.4" fill="#F1BF00" />
            <rect x="10.6" y="16.2" width="2.3" height="2.4" fill="#FFFFFF" />
          </>
        );

      case 'PT':
        return (
          <>
            <rect width="13" height="32" fill="#006600" />
            <rect x="13" width="19" height="32" fill="#FF0000" />
            <circle cx="13" cy="16" r="4.8" fill="#FFCC00" />
            <rect x="10.7" y="13.3" width="4.6" height="5.4" rx="1.8" fill="#FF0000" />
            <rect x="11.7" y="14.3" width="2.6" height="3.4" rx="0.9" fill="#FFFFFF" />
          </>
        );

      case 'GR':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            {[0, 7.1, 14.2, 21.3, 28.4].map((y) => (
              <rect key={y} y={y} width="32" height="3.6" fill="#0D5EAF" />
            ))}
            <rect width="16" height="17.8" fill="#0D5EAF" />
            <rect x="6.5" y="0" width="3" height="17.8" fill="#FFFFFF" />
            <rect x="0" y="7.4" width="16" height="3" fill="#FFFFFF" />
          </>
        );

      case 'FI':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            <rect x="9.5" width="5.5" height="32" fill="#003580" />
            <rect y="13.2" width="32" height="5.5" fill="#003580" />
          </>
        );

      case 'DK':
        return (
          <>
            <rect width="32" height="32" fill="#C8102E" />
            <rect x="9.5" width="4.4" height="32" fill="#FFFFFF" />
            <rect y="13.8" width="32" height="4.4" fill="#FFFFFF" />
          </>
        );

      case 'SE':
        return (
          <>
            <rect width="32" height="32" fill="#006AA7" />
            <rect x="9.5" width="4.8" height="32" fill="#FECC02" />
            <rect y="13.6" width="32" height="4.8" fill="#FECC02" />
          </>
        );

      case 'NO':
        return (
          <>
            <rect width="32" height="32" fill="#BA0C2F" />
            <rect x="8.8" width="6.4" height="32" fill="#FFFFFF" />
            <rect y="12.8" width="32" height="6.4" fill="#FFFFFF" />
            <rect x="10.4" width="3.2" height="32" fill="#00205B" />
            <rect y="14.4" width="32" height="3.2" fill="#00205B" />
          </>
        );

      case 'IS':
        return (
          <>
            <rect width="32" height="32" fill="#02529C" />
            <rect x="8.8" width="6.4" height="32" fill="#FFFFFF" />
            <rect y="12.8" width="32" height="6.4" fill="#FFFFFF" />
            <rect x="10.4" width="3.2" height="32" fill="#DC1E35" />
            <rect y="14.4" width="32" height="3.2" fill="#DC1E35" />
          </>
        );

      case 'CZ':
        return (
          <>
            <rect width="32" height="16" fill="#FFFFFF" />
            <rect y="16" width="32" height="16" fill="#D7141A" />
            <polygon points="0,0 16,16 0,32" fill="#11457E" />
          </>
        );

      case 'BE':
        return (
          <>
            <rect width="10.7" height="32" fill="#111111" />
            <rect x="10.7" width="10.6" height="32" fill="#FDDA24" />
            <rect x="21.3" width="10.7" height="32" fill="#EF3340" />
          </>
        );

      case 'IE':
        return (
          <>
            <rect width="10.7" height="32" fill="#169B62" />
            <rect x="10.7" width="10.6" height="32" fill="#FFFFFF" />
            <rect x="21.3" width="10.7" height="32" fill="#FF883E" />
          </>
        );

      case 'RU':
        return (
          <>
            <rect width="32" height="10.7" fill="#FFFFFF" />
            <rect y="10.7" width="32" height="10.6" fill="#0039A6" />
            <rect y="21.3" width="32" height="10.7" fill="#D52B1E" />
          </>
        );

      case 'US':
        return (
          <>
            <rect width="32" height="32" fill="#FFFFFF" />
            {[0, 5, 10, 15, 20, 25, 30].map((y) => (
              <rect key={y} y={y} width="32" height="2.5" fill="#B22234" />
            ))}
            <rect width="16" height="17.5" fill="#3C3B6E" />
            {[4, 8, 12].map((x) =>
              [4, 8.5, 13].map((y) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="0.95" fill="#FFFFFF" />
              ))
            )}
          </>
        );

      case 'CA':
        return (
          <>
            <rect width="9" height="32" fill="#FF0000" />
            <rect x="9" width="14" height="32" fill="#FFFFFF" />
            <rect x="23" width="9" height="32" fill="#FF0000" />
            <polygon
              fill="#FF0000"
              points="16,9 17.5,13 20.5,12 19,15.5 21,17 17,17.5 16.5,22 15.5,22 15,17.5 11,17 13,15.5 11.5,12 14.5,13"
            />
          </>
        );

      case 'MX':
        return (
          <>
            <rect width="10.7" height="32" fill="#006847" />
            <rect x="10.7" width="10.6" height="32" fill="#FFFFFF" />
            <rect x="21.3" width="10.7" height="32" fill="#CE1126" />
            <circle cx="16" cy="16" r="3" fill="#8C6239" />
            <path d="M13.3,17.2 Q16,20.2 18.7,17.2" stroke="#006847" strokeWidth="1.2" fill="none" />
          </>
        );

      case 'BR':
        return (
          <>
            <rect width="32" height="32" fill="#009C3B" />
            <polygon points="16,4.5 28.5,16 16,27.5 3.5,16" fill="#FFDF00" />
            <circle cx="16" cy="16" r="6" fill="#002776" />
            <path d="M10.4,15 Q16.2,13.4 21.8,17.4" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
          </>
        );

      case 'EG':
        return (
          <>
            <rect width="32" height="10.7" fill="#CE1126" />
            <rect y="10.7" width="32" height="10.6" fill="#FFFFFF" />
            <rect y="21.3" width="32" height="10.7" fill="#111111" />
            <path d="M13.5,13.3 H18.5 L17.6,18.7 H14.4 Z" fill="#C09300" />
            <circle cx="16" cy="12.7" r="1.1" fill="#C09300" />
          </>
        );

      case 'ZA':
        return (
          <>
            <rect width="32" height="16" fill="#E03C31" />
            <rect y="16" width="32" height="16" fill="#001489" />
            <path d="M0,0 L16,16 L0,32 M16,16 H32" stroke="#FFFFFF" strokeWidth="7.8" fill="none" />
            <path d="M0,0 L16,16 L0,32 M16,16 H32" stroke="#007749" strokeWidth="5.2" fill="none" />
            <polygon points="0,4.5 11.5,16 0,27.5" fill="#FFB81C" />
            <polygon points="0,7.5 8.5,16 0,24.5" fill="#111111" />
          </>
        );

      default:
        return (
          <>
            <rect width="32" height="32" fill="#23232A" />
            <text
              x="16"
              y="19.8"
              textAnchor="middle"
              fill="#D4D4D8"
              fontSize="10"
              fontWeight="600"
              fontFamily="SF Mono, ui-monospace, Menlo, monospace"
            >
              {code.slice(0, 2)}
            </text>
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={`block shrink-0 rounded-full ${className}`}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="16" cy="16" r="16" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {renderArtwork()}
        <circle
          cx="16"
          cy="16"
          r="15.5"
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
};

import { memo } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { colors, type ColorToken } from '@/theme';

export type IconName =
  | 'back'
  | 'arrowRight'
  | 'arrowUpRight'
  | 'check'
  | 'plus'
  | 'close'
  | 'moon'
  | 'sun'
  | 'sunHalf'
  | 'clock'
  | 'feather'
  | 'bottle'
  | 'compass'
  | 'paw'
  | 'chat'
  | 'lock'
  | 'soundOn'
  | 'soundOff'
  | 'user'
  | 'book'
  | 'bookmark'
  | 'shield'
  | 'phone'
  | 'mail'
  | 'apple'
  | 'google';

type Props = { name: IconName; size?: number; color?: ColorToken; strokeWidth?: number };

/** Line icons drawn on a 24-pt grid, matching the 1.5-pt strokes in the Figma flow. */
export const Icon = memo(function Icon({
  name,
  size = 24,
  color = 'ink',
  strokeWidth = 1.6,
}: Props) {
  const c = colors[color];
  const s = {
    stroke: c,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  const body = (() => {
    switch (name) {
      case 'back':
        return <Path d="M15 5l-7 7 7 7" {...s} />;
      case 'arrowRight':
        return <Path d="M5 12h14M13 6l6 6-6 6" {...s} />;
      case 'arrowUpRight':
        return <Path d="M7 17L17 7M9 7h8v8" {...s} />;
      case 'check':
        return <Path d="M5 12.5l4.5 4.5L19 7.5" {...s} />;
      case 'plus':
        return <Path d="M12 5v14M5 12h14" {...s} />;
      case 'close':
        return <Path d="M6 6l12 12M18 6L6 18" {...s} />;
      case 'moon':
        return <Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" {...s} />;
      case 'sun':
        return (
          <>
            <Circle cx={12} cy={12} r={4} {...s} />
            <Path
              d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
              {...s}
            />
          </>
        );
      case 'sunHalf':
        return (
          <Path
            d="M3 17h18M7 17a5 5 0 0 1 10 0M12 6v2.5M5.5 9.5l1.6 1.6M18.5 9.5l-1.6 1.6M4 21h16"
            {...s}
          />
        );
      case 'clock':
        return (
          <>
            <Circle cx={12} cy={12} r={9} {...s} />
            <Path d="M12 7v5l3.5 2" {...s} />
          </>
        );
      case 'feather':
        return <Path d="M20 4c-7 0-12 5-12 12v4M8 16l6-6M12 12h5c2-2 3-5 3-8" {...s} />;
      case 'bottle':
        return (
          <Path
            d="M10 3h4M10.5 3v3.5L8 10v9.5A1.5 1.5 0 0 0 9.5 21h5a1.5 1.5 0 0 0 1.5-1.5V10l-2.5-3.5V3M8 13h8"
            {...s}
          />
        );
      case 'compass':
        return (
          <>
            <Circle cx={12} cy={12} r={9} {...s} />
            <Path d="M15.5 8.5l-2 5-5 2 2-5z" {...s} />
          </>
        );
      case 'paw':
        return (
          <>
            <Path
              d="M12 13c-3 0-5.5 2.8-5.5 5 0 1.6 1.4 2.5 3 2.2 1-.2 1.6-.6 2.5-.6s1.5.4 2.5.6c1.6.3 3-.6 3-2.2 0-2.2-2.5-5-5.5-5z"
              {...s}
            />
            <Circle cx={7} cy={10} r={1.8} {...s} />
            <Circle cx={10.2} cy={6.5} r={1.8} {...s} />
            <Circle cx={13.8} cy={6.5} r={1.8} {...s} />
            <Circle cx={17} cy={10} r={1.8} {...s} />
          </>
        );
      case 'chat':
        return (
          <Path
            d="M4 6.5A2.5 2.5 0 0 1 6.5 4h7A2.5 2.5 0 0 1 16 6.5v4a2.5 2.5 0 0 1-2.5 2.5H9l-3.5 3v-3A2.5 2.5 0 0 1 4 10.5zM16 9h1.5A2.5 2.5 0 0 1 20 11.5v4a2.5 2.5 0 0 1-1.5 2.3V20l-2.7-2H13"
            {...s}
          />
        );
      case 'lock':
        return (
          <>
            <Rect x={5} y={10.5} width={14} height={10} rx={2.5} {...s} />
            <Path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3M12 14.5v2.5" {...s} />
          </>
        );
      case 'soundOn':
        return (
          <Path
            d="M4 9.5h3l4.5-4v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"
            {...s}
          />
        );
      case 'soundOff':
        return <Path d="M4 9.5h3l4.5-4v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5" {...s} />;
      case 'user':
        return (
          <>
            <Circle cx={12} cy={8.5} r={3.5} {...s} />
            <Path d="M5 20a7 7 0 0 1 14 0" {...s} />
          </>
        );
      case 'book':
        return (
          <Path
            d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"
            {...s}
          />
        );
      case 'bookmark':
        return <Path d="M7 4h10v16l-5-3.5L7 20z" {...s} />;
      case 'shield':
        return <Path d="M12 3l7 3v5.5c0 4.2-3 8-7 9.5-4-1.5-7-5.3-7-9.5V6zM9 12l2 2 4-4" {...s} />;
      case 'phone':
        return (
          <>
            <Rect x={7} y={3} width={10} height={18} rx={2.5} {...s} />
            <Path d="M11 18h2" {...s} />
          </>
        );
      case 'mail':
        return (
          <>
            <Rect x={3.5} y={5.5} width={17} height={13} rx={2.5} {...s} />
            <Path d="M4.5 7l7.5 6 7.5-6" {...s} />
          </>
        );
      case 'apple':
        return (
          <Path
            d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.5-1-2.5-3.7zM14.1 5.8c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z"
            fill={c}
          />
        );
      case 'google':
        return (
          <>
            <Path
              d="M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.1a4.4 4.4 0 0 1-1.9 2.9v2.4h3.1c1.8-1.7 2.7-4.1 2.7-7z"
              fill="#4285F4"
            />
            <Path
              d="M12 21.5c2.6 0 4.7-.9 6.3-2.3l-3.1-2.4c-.9.6-1.9.9-3.2.9-2.5 0-4.6-1.7-5.3-3.9H3.5v2.5a9.5 9.5 0 0 0 8.5 5.2z"
              fill="#34A853"
            />
            <Path d="M6.7 13.8a5.7 5.7 0 0 1 0-3.6V7.7H3.5a9.5 9.5 0 0 0 0 8.6z" fill="#FBBC05" />
            <Path
              d="M12 6.3c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.5 9.5 0 0 0 3.5 7.7l3.2 2.5C7.4 8 9.5 6.3 12 6.3z"
              fill="#EA4335"
            />
          </>
        );
    }
  })();

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      {body}
    </Svg>
  );
});

export const colors = {
  bg: '#FFF9EE',
  surface: '#FFFFFF',
  ink: '#1F2A37',
  inkSoft: '#5B6B7C',
  line: '#EADFCB',

  green: '#16A34A',
  greenDark: '#0F7A37',
  greenSoft: '#DCFCE7',

  yellow: '#FFC531',
  yellowDark: '#D99A00',
  yellowSoft: '#FFF4CC',

  blue: '#2563EB',
  blueDark: '#1745B0',
  blueSoft: '#DBEAFE',

  orange: '#F97316',
  orangeDark: '#C2560C',
  orangeSoft: '#FFEDD5',

  purple: '#8B5CF6',
  purpleDark: '#6236C9',
  purpleSoft: '#EDE9FE',

  locked: '#D9D2C3',
  lockedDark: '#B5AC99',
};

/** Una paleta por unidad para que el camino se sienta variado. */
export const unitPalette = [
  { main: colors.green, dark: colors.greenDark, soft: colors.greenSoft },
  { main: colors.blue, dark: colors.blueDark, soft: colors.blueSoft },
  { main: colors.orange, dark: colors.orangeDark, soft: colors.orangeSoft },
  { main: colors.purple, dark: colors.purpleDark, soft: colors.purpleSoft },
  { main: colors.yellowDark, dark: '#A87500', soft: colors.yellowSoft },
];

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const space = (n: number) => n * 4;

/** Nunito (redondeada y amigable). Los nombres coinciden con los que carga `useFonts`. */
export const fonts = {
  w500: 'Nunito_600SemiBold',
  w600: 'Nunito_700Bold',
  w700: 'Nunito_700Bold',
  w800: 'Nunito_800ExtraBold',
  w900: 'Nunito_900Black',
};

export const font = {
  title: { fontSize: 28, fontFamily: fonts.w900, color: colors.ink },
  h2: { fontSize: 20, fontFamily: fonts.w800, color: colors.ink },
  body: { fontSize: 17, fontFamily: fonts.w500, color: colors.ink },
  small: { fontSize: 14, fontFamily: fonts.w600, color: colors.inkSoft },
};

import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { color } from '../theme';

// Brazos del símbolo de Amía. Decorativo: el botón "Me está costando" ocupa el lugar de la cabeza.
const VISTA = { x: 569, y: 663, ancho: 775, alto: 578 };
export const altoAbrazo = (ancho) => (ancho * VISTA.alto) / VISTA.ancho;

export default function Abrazo({ ancho }) {
  return <View aria-hidden style={s.capa}>
    <Svg width={ancho} height={altoAbrazo(ancho)} viewBox={`${VISTA.x} ${VISTA.y} ${VISTA.ancho} ${VISTA.alto}`}
      fill="none" stroke={color.dibujo} strokeWidth={21} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M942 865C890 825 850 780 805 727C770 685 730 674 697 674C620 674 580 730 580 800C580 870 625 940 672 990L720 1034" />
      <Path d="M895 915C975 865 1040 800 1100 727C1130 690 1175 674 1213 674C1290 674 1333 735 1333 795C1333 860 1300 920 1260 955C1215 995 1160 1007 1105 1007C1010 1007 930 955 880 920C830 888 810 863 775 863C720 863 690 905 690 950C690 985 705 1015 725 1038C780 1110 850 1160 915 1205C945 1235 975 1235 1000 1205C1090 1140 1160 1080 1250 960" />
    </Svg>
  </View>;
}

const s = StyleSheet.create({ capa: { pointerEvents: 'none' } });

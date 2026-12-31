import React from 'react';
import {
  Image,
  ImageStyle,
  StyleProp,
} from 'react-native';

/**
 * Logotipo oficial do NÔDJUNTA MOBILIDADE.
 *
 * Os ficheiros vivem em `mobile/assets/`:
 *  - `logo.png`       → logotipo completo (selo + nome), para fundos escuros;
 *  - `logo-mark.png`  → só o selo, para cabeçalhos e espaços reduzidos.
 *
 * Para trocar pelo ficheiro original basta substituir esses dois ficheiros.
 */
const LOGO = require('../../assets/logo.png');
const LOGO_MARK = require('../../assets/logo-mark.png');

// Proporção do logotipo completo (largura / altura).
const LOGO_RATIO = 1388 / 1088;

type Props = {
  variant?: 'full' | 'mark';
  width?: number;
  style?: StyleProp<ImageStyle>;
};

export default function BrandLogo({
  variant = 'full',
  width = 220,
  style,
}: Props) {
  const isMark = variant === 'mark';

  return (
    <Image
      source={isMark ? LOGO_MARK : LOGO}
      accessibilityRole="image"
      accessibilityLabel="NÔDJUNTA MOBILIDADE"
      resizeMode="contain"
      style={[
        {
          width,
          height: isMark ? width : Math.round(width / LOGO_RATIO),
        },
        style,
      ]}
    />
  );
}

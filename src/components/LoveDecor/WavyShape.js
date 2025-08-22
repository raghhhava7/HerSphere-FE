import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../../utils/theme';

const WavyShape = ({ width = 100, height = 40, color = colors.softPurple, style = {} }) => {
  return (
    <View style={style}>
      <Svg width={width} height={height} viewBox="0 0 100 40">
        <Path
          d="M0,20 C20,10 30,30 50,20 C70,10 80,30 100,20 L100,40 L0,40 Z"
          fill={color}
        />
      </Svg>
    </View>
  );
};

export default WavyShape;
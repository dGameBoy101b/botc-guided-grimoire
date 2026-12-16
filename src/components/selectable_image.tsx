import { Image, ImageSource } from 'expo-image';
import { DimensionValue, Pressable } from 'react-native';
import { grimPurple } from './colors';

type Props = {
  label: string;
  uri: ImageSource | string | number;
  width: DimensionValue;
  height: DimensionValue;
  selected: boolean;
  onPress: () => void;
};

export default function SelectableImage({ label, uri, width, height, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      style={{
        borderWidth: 10,
        borderColor: selected ? grimPurple : 'transparent',
        borderRadius: 10,
      }}
    >
      <Image
        source={uri}
        style={{ width: width, height: height }}
        contentFit="contain"
        alt={label}
      />
    </Pressable>
  );
}
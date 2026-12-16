import { ImageSource } from "expo-image";
import { Button, DimensionValue, TextInput, View } from "react-native";
import SelectableImage from "./selectable_image";

export interface CountableImageProps {
	label: string;
	uri: ImageSource | string | number;
	width: DimensionValue;
	height: DimensionValue;
	count: number;
	max: number;
	onChange: (value: number) => void;
}

export function CountableImage({ label, uri, width, height, count, max = Infinity, onChange }: CountableImageProps) {
	function onInput(text: string) {
		const count = parseInt(text, 10);
		if (Number.isNaN(count)) {
			return;
		}
		onChange(Math.max(0, Math.min(max, count)));

	}
	function onToggle() {
		onChange(count < 1 && max > 0 ? 1 : 0);
	}
	function onIncrement() { onChange(count + 1); }
	function onDecrement() { onChange(count - 1); }
	return (<View>
		<SelectableImage label={label} uri={uri} width={width} height={height} selected={count > 0} onPress={onToggle} />
		{count > 0 && max > 1 && <View style={{ position: "absolute", bottom: 10, left: 10, right: 10, flexDirection: "row" }}>
			<Button onPress={onDecrement} disabled={count <= 1} title="-" />
			<TextInput style={{ textAlign: "center", fontSize: 18, flex: 1, minWidth: 50 }} inputMode="numeric" value={count.toString()} onChangeText={onInput} />
			<Button onPress={onIncrement} disabled={count >= max} title="+" />
		</View>}
	</View>);
}
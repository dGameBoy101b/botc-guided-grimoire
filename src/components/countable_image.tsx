import { Button, DimensionValue, TextInput, View } from "react-native";
import SelectableImage from "./selectable_image";

export interface CountableImageProps {
	label: string;
	uri: string;
	width: DimensionValue;
	height: DimensionValue;
	count: number;
	max: number;
	onChange: (value: number) => void;
}

export function CountableImage({ label, uri, width, height, count, max = NaN, onChange }: CountableImageProps) {
	function onInput(text: string) {
		let count = parseInt(text, 10);
		if (Number.isNaN(count)) {
			return;
		}
		count = Math.max(0, count);
		if (!Number.isNaN(max)) {
			count = Math.min(max, count);
		}
		onChange(count);

	}
	function onToggle() {
		onChange(count < 1 && (Number.isNaN(max) || max > 0) ? 1 : 0);
	}
	function onIncrement() { onChange(count + 1); }
	function onDecrement() { onChange(count - 1); }
	return (<View>
		<SelectableImage label={label} uri={uri} width={width} height={height} selected={count > 0} onPress={onToggle} />
		{count > 0 && (Number.isNaN(max) || max > 1) && <View style={{ position: "absolute", bottom: 10, left: 10, right: 10, flexDirection: "row" }}>
			<Button onPress={onDecrement} title="-" />
			<TextInput style={{ textAlign: "center", fontSize: 18, flex: 1, minWidth: 50 }} inputMode="numeric" value={count.toString()} onChangeText={onInput} />
			<Button onPress={onIncrement} disabled={Boolean(!Number.isNaN(max) && (count >= max))} title="+" />
		</View>}
	</View>);
}
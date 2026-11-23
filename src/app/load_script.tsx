import AlertModal from "@/components/alert_modal";
import SelectableImage from "@/components/selectable_image";
import { useOfficialDataEffect } from "@/reducers/official_data";
import { Edition, useScriptReducer } from "@/reducers/script";
import { DocumentPickerAsset, getDocumentAsync } from 'expo-document-picker';
import { Redirect } from "expo-router";
import { useState } from "react";
import { Button, Text, View } from "react-native";

export default function Script() {
	const [edition, setEdition] = useState(Edition.TroubleBrewing);
	const [file, setFile] = useState<DocumentPickerAsset | null>(null);
	const buttonWidth = 150;
	const buttonHeight = 150;
	const [script, dispatch] = useScriptReducer();

	useOfficialDataEffect(script.official, (value) => dispatch({ type: "load_official", data: value }));

	function onLoadCustom() {
		setEdition(Edition.Custom);
		const promise = getDocumentAsync({ type: "application/json" });
		promise.then((result) => { if (!result.canceled) { setFile(result.assets[0]); } });
	}
	return (
		<View style={{ height: "100%", flexDirection: "column", justifyContent: "space-between" }}>
			<View>
				<View style={{ flexDirection: "column" }}>
					<View style={{ flexDirection: "row", justifyContent: "center", width: "100%" }}>
						<SelectableImage label="Trouble Brewing" uri="https://release.botc.app/resources/editions/tb/logo.webp" width={buttonWidth} height={buttonHeight}
							selected={edition == Edition.TroubleBrewing} onPress={() => setEdition(Edition.TroubleBrewing)} />
						<SelectableImage label="Bad Moon Rising" uri="https://release.botc.app/resources/editions/bmr/logo.webp" width={buttonWidth} height={buttonHeight}
							selected={edition == Edition.BadMoonRising} onPress={() => setEdition(Edition.BadMoonRising)} />
					</View>
					<View style={{ flexDirection: "row", justifyContent: "center", width: "100%" }}>
						<SelectableImage label="Sects & Violets" uri="https://release.botc.app/resources/editions/snv/logo.webp" width={buttonWidth} height={buttonHeight}
							selected={edition == Edition.SectsAndViolets} onPress={() => setEdition(Edition.SectsAndViolets)} />
						<SelectableImage label="Custom" uri="https://release.botc.app/resources/editions/custom/logo.webp" width={buttonWidth} height={buttonHeight}
							selected={edition == Edition.Custom} onPress={() => setEdition(Edition.Custom)} />
					</View>
				</View>
				{edition == Edition.Custom && <Text style={{ width: "100%", textAlign: "center", fontSize: 24, flexGrow: 1 }}>{file?.name}</Text>}
			</View>
			<View style={{ flexDirection: "row", justifyContent: "space-between", width: "100%" }}>
				<Button title="Load Custom" onPress={onLoadCustom} />
				{!script.official && (<Text>Loading official data...</Text>)}
				<Button title="Import" disabled={!script.official || (edition == Edition.Custom && !file)} onPress={() => dispatch({ type: "load_script", edition: edition, file: file?.uri || "" })} />
				<AlertModal title="Script Import Error" message={script.error?.message || ""} isOpen={script.error != undefined} onConfirm={() => dispatch({ type: "clear_error" })} />
				{script.error == undefined && script.characters.length > 1 && <Redirect href="./select_characters" />}
			</View>
		</View>
	);
}
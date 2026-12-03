import AlertModal from "@/components/alert_modal";
import { useGameState, useGameStateDispatch } from "@/components/game_state_provider";
import SelectableImage from "@/components/selectable_image";
import { useOfficialDataEffect } from "@/reducers/official_data";
import { Edition } from "@/reducers/script";
import { DocumentPickerAsset, getDocumentAsync } from 'expo-document-picker';
import { File } from "expo-file-system";
import { Redirect } from "expo-router";
import { useState } from "react";
import { Button, Text, View } from "react-native";

export default function Script() {
	const [edition, setEdition] = useState(Edition.TroubleBrewing);
	const [file, setFile] = useState<DocumentPickerAsset | null>(null);
	const [fileContent, setFileContent] = useState("");
	const script = useGameState().script;
	const dispatch = useGameStateDispatch();
	const buttonWidth = 150;
	const buttonHeight = 150;
	const disableImport = !script.official || (edition == Edition.Custom && !(file && fileContent));

	useOfficialDataEffect(script.official, (value) => dispatch({ type: "load_official", data: value }));

	function onLoadCustom() {
		setEdition(Edition.Custom);
		const promise = getDocumentAsync({ type: "application/json" });
		promise.then((result) => {
			if (result.canceled) {
				return;
			}
			const asset = result.assets[0];
			setFile(asset);
			setFileContent("");
			if (asset.file) {
				asset.file.text().then(setFileContent);
			} else {
				new File(asset.uri).text().then(setFileContent);
			}
		});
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
				<View style={{ flexGrow: 1, flexDirection: "column" }}>
					{!script.official && (<Text>Loading official data...</Text>)}
					{file && !fileContent && (<Text>Reading custom file...</Text>)}
				</View>
				<Button title="Import" disabled={disableImport} onPress={() => dispatch({ type: "load_script", edition: edition, filename: file?.uri || "", content: fileContent })} />
				<AlertModal title="Script Import Error" message={script.error?.message || ""} isOpen={script.error != undefined} onConfirm={() => dispatch({ type: "clear_error" })} />
				{script.error == undefined && script.characters.length > 1 && <Redirect href="./select_characters" />}
			</View>
		</View>
	);
}
import { Button, Modal, Text, View } from "react-native";

export default function AlertModal({ title, message, isOpen, onConfirm }: { title: string, message: string, isOpen: boolean, onConfirm: () => void }) {

	return <Modal visible={isOpen} transparent>
		<View style={{ width: "100%", height: "100%", justifyContent: "space-around", alignItems: "center", backgroundColor: "#cccccc77" }}>
			<View style={{ flexDirection: "column", backgroundColor: "#21102F", gap: 20, padding: 20 }}>
				<Text style={{ width: "100%", textAlign: "center", fontWeight: "bold", fontSize: 18, color: "white" }}>{title}</Text>
				<Text style={{ width: "100%", textAlign: "center", color: "white" }}>{message}</Text>
				<View style={{ width: "100%", flexDirection: "row", justifyContent: "space-around", gap: 100 }}>
					<Button title="Okay" onPress={() => { onConfirm(); }} />
				</View>
			</View>
		</View>
	</Modal>
}
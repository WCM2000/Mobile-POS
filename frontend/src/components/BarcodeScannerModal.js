import React, { useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, SafeAreaView } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { COLORS, SHADOWS } from '../utils/styles';

const BarcodeScannerModal = ({ visible, onScanned, onClose }) => {
  const [permission, requestPermission] = useCameraPermissions();
  const hasScannedRef = useRef(false);

  const handleBarcodeScanned = ({ data }) => {
    if (hasScannedRef.current) return;
    hasScannedRef.current = true;
    onScanned(data);
  };

  const handleShow = () => {
    hasScannedRef.current = false;
  };

  return (
    <Modal visible={visible} animationType="slide" onShow={handleShow} onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>📷 Scan Barcode</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>
        </View>

        {!permission ? (
          <View style={styles.centered} />
        ) : !permission.granted ? (
          <View style={styles.centered}>
            <Text style={styles.permissionText}>
              Camera access is required to scan barcodes.
            </Text>
            <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
              <Text style={styles.permissionBtnText}>Grant Camera Permission</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <CameraView
            style={styles.camera}
            barcodeScannerSettings={{
              barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'],
            }}
            onBarcodeScanned={handleBarcodeScanned}
          >
            <View style={styles.overlay}>
              <View style={styles.scanFrame} />
              <Text style={styles.hint}>Align the barcode within the frame</Text>
            </View>
          </CameraView>
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.darkBg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: { color: COLORS.textLight, fontSize: 18, fontWeight: '800' },
  closeIcon: { color: COLORS.textLight, fontSize: 22, fontWeight: '700' },
  camera: { flex: 1 },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 260,
    height: 160,
    borderWidth: 3,
    borderColor: COLORS.primary,
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  hint: {
    color: COLORS.textLight,
    marginTop: 16,
    fontSize: 13,
    fontWeight: '600',
  },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  permissionText: {
    color: COLORS.textLight,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 20,
  },
  permissionBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    ...SHADOWS.medium,
  },
  permissionBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});

export default BarcodeScannerModal;

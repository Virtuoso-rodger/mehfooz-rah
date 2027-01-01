import React, { useEffect, useState } from 'react';
import { Alert, Button, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { auth, db, serverTime, storage } from '../services/firebase';
import { missingDocs, REQUIRED_DOCS } from '../utils/validation';
import { styles } from './styles';

const LABELS = {
  cnic: 'CNIC (front)',
  licence: 'Driving licence',
  registration: 'Vehicle registration',
  policeCertificate: 'Police character certificate',
};

// UC-01 steps 5–6: one upload per document, then submit for review.
export default function DriverDocumentsScreen({ navigation }) {
  const uid = auth().currentUser.uid;
  const [docs, setDocs] = useState({});
  const [uploading, setUploading] = useState(null);

  useEffect(() => db().collection('drivers').doc(uid)
    .onSnapshot(snap => setDocs((snap.data() && snap.data().docs) || {})), [uid]);

  async function upload(type) {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) { Alert.alert('Camera permission is needed'); return; }
    const shot = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (shot.canceled) return;

    const path = `drivers/${uid}/${type}.jpg`;
    setUploading(type);
    try {
      // Storage rules reject files over 5 MB or that are not images.
      await storage().ref(path).putFile(shot.assets[0].uri, { contentType: 'image/jpeg' });
      await db().collection('drivers').doc(uid).update({ [`docs.${type}`]: path });
    } catch (e) {
      Alert.alert('Upload failed', 'Check your connection and try again.');
    } finally {
      setUploading(null);
    }
  }

  async function submit() {
    // Rules let a driver move only from "rejected" back to "pending", nothing else.
    await db().collection('drivers').doc(uid).update({ status: 'pending', submittedAt: serverTime() });
    Alert.alert('Submitted', 'The admin will review your documents.');
    navigation.navigate('DriverStatus');
  }

  const missing = missingDocs(docs);

  return (
    <View style={styles.screen}>
      {REQUIRED_DOCS.map(type => (
        <View key={type} style={[styles.card, styles.row]}>
          <Text>{docs[type] ? '✓ ' : ''}{LABELS[type]}</Text>
          <Button title={uploading === type ? 'Uploading…' : docs[type] ? 'Retake' : 'Take photo'}
            onPress={() => upload(type)} disabled={!!uploading} />
        </View>
      ))}
      <View style={{ height: 16 }} />
      <Button title="Submit for review" onPress={submit} disabled={missing.length > 0} />
      {missing.length > 0 && <Text style={styles.muted}>{missing.length} document(s) still missing.</Text>}
    </View>
  );
}

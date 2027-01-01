import React, { useEffect, useState } from 'react';
import { Button, Text, View } from 'react-native';
import { auth, db } from '../services/firebase';
import { missingDocs } from '../utils/validation';
import { styles } from './styles';

const MESSAGES = {
  none: 'Add your vehicle details and documents to apply.',
  pending: 'Your documents are with the admin for review.',
  approved: 'Approved. Complete identity verification (coming in the next update).',
  verified: 'You are verified and visible to riders nearby.',
  rejected: 'Your application was rejected. Fix the issue below and resubmit.',
  suspended: 'Your account is suspended. Contact support.',
  banned: 'Your account is banned.',
};

// Listens to drivers/{uid} live, so an admin's decision shows up immediately.
export default function DriverStatusScreen({ navigation }) {
  const [driver, setDriver] = useState(undefined);
  const uid = auth().currentUser.uid;

  useEffect(() => db().collection('drivers').doc(uid)
    .onSnapshot(snap => setDriver(snap.exists ? snap.data() : null)), [uid]);

  if (driver === undefined) return null;
  const status = driver ? driver.status : 'none';
  const missing = driver ? missingDocs(driver.docs) : [];

  return (
    <View style={styles.screen}>
      <Text style={styles.h1}>Status: {status}</Text>
      <Text>{MESSAGES[status]}</Text>
      {status === 'rejected' && <Text style={styles.muted}>Reason: {driver.rejectReason}</Text>}

      {(status === 'none' || status === 'rejected') && (
        <>
          <View style={{ height: 16 }} />
          <Button title="1. Vehicle and route details" onPress={() => navigation.navigate('DriverProfile')} />
          <View style={{ height: 8 }} />
          <Button title={`2. Documents${missing.length ? ` (${missing.length} missing)` : ' ✓'}`}
            onPress={() => navigation.navigate('DriverDocuments')} disabled={!driver} />
        </>
      )}
      <View style={{ flex: 1 }} />
      <Button title="Log out" onPress={() => auth().signOut()} />
    </View>
  );
}

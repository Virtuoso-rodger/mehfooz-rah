import React, { useState } from 'react';
import { Alert, Button, Text, TextInput, View } from 'react-native';
import { auth } from '../services/firebase';
import { isValidOtp, normalizePkPhone } from '../utils/validation';
import { styles } from './styles';

// UC-01 steps 2–3: phone number, then the one-time SMS code.
export default function PhoneLoginScreen() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  async function sendCode() {
    const e164 = normalizePkPhone(phone);
    if (!e164) { Alert.alert('Check the number', 'Enter a Pakistani mobile number, e.g. 0300 1234567.'); return; }
    setBusy(true);
    try {
      setConfirm(await auth().signInWithPhoneNumber(e164));
    } catch (e) {
      Alert.alert('Could not send code', e.message);
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode() {
    if (!isValidOtp(code)) { Alert.alert('Enter the 6-digit code'); return; }
    setBusy(true);
    try {
      await confirm.confirm(code); // App.js notices the login and moves on
    } catch (e) {
      Alert.alert('Wrong or expired code', 'Try again or request a new code.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.h1}>Safe monthly pick and drop</Text>
      {!confirm ? (
        <>
          <Text style={styles.label}>Mobile number</Text>
          <TextInput style={styles.input} keyboardType="phone-pad" placeholder="0300 1234567"
            value={phone} onChangeText={setPhone} />
          <Button title={busy ? 'Sending…' : 'Send code'} onPress={sendCode} disabled={busy} />
        </>
      ) : (
        <>
          <Text style={styles.label}>Code sent to {normalizePkPhone(phone)}</Text>
          <TextInput style={styles.input} keyboardType="number-pad" maxLength={6} placeholder="123456"
            value={code} onChangeText={setCode} />
          <Button title={busy ? 'Checking…' : 'Verify'} onPress={verifyCode} disabled={busy} />
          <View style={{ height: 12 }} />
          <Button title="Change number" onPress={() => { setConfirm(null); setCode(''); }} />
        </>
      )}
    </View>
  );
}

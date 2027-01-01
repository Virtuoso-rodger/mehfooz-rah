import React, { useState } from 'react';
import { Alert, Button, Text, TextInput, View } from 'react-native';
import { auth, db, serverTime } from '../services/firebase';
import { styles } from './styles';

// Creates users/{uid} with a role. Security Rules only allow "rider" or "driver" here.
export default function RoleSelectScreen() {
  const [name, setName] = useState('');
  const [gender, setGender] = useState(null);

  async function choose(role) {
    if (!name.trim() || !gender) { Alert.alert('Enter your name and choose your gender'); return; }
    const user = auth().currentUser;
    try {
      await db().collection('users').doc(user.uid).set({
        phone: user.phoneNumber,
        name: name.trim(),
        gender,
        role,
        createdAt: serverTime(),
      });
    } catch (e) {
      Alert.alert('Could not save', e.message);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.h1}>Tell us about you</Text>
      <Text style={styles.label}>Full name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="As on your CNIC" />
      <Text style={styles.label}>Gender</Text>
      <View style={styles.row}>
        <Button title={gender === 'female' ? '● Female' : 'Female'} onPress={() => setGender('female')} />
        <Button title={gender === 'male' ? '● Male' : 'Male'} onPress={() => setGender('male')} />
      </View>
      <View style={{ height: 24 }} />
      <Button title="I need a ride (rider / parent)" onPress={() => choose('rider')} />
      <View style={{ height: 12 }} />
      <Button title="I am a driver" onPress={() => choose('driver')} />
    </View>
  );
}

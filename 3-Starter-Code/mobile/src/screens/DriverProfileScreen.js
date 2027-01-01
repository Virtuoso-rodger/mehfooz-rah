import React, { useState } from 'react';
import { Alert, Button, ScrollView, Text, TextInput } from 'react-native';
import * as Location from 'expo-location';
import { geohashForLocation } from 'geofire-common';
import { auth, db, GeoPoint, serverTime } from '../services/firebase';
import { isValidPlate, isValidSeats, isValidTime } from '../utils/validation';
import { styles } from './styles';

const ALL_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

// UC-01 step 4: vehicle, seats, usual timing and start point.
export default function DriverProfileScreen({ navigation }) {
  const [make, setMake] = useState('');
  const [plate, setPlate] = useState('');
  const [seats, setSeats] = useState('4');
  const [start, setStart] = useState('07:00');
  const [end, setEnd] = useState('14:00');
  const [days, setDays] = useState(['mon', 'tue', 'wed', 'thu', 'fri']);

  const toggleDay = d => setDays(ds => (ds.includes(d) ? ds.filter(x => x !== d) : [...ds, d]));

  async function save() {
    const n = Number(seats);
    if (!make.trim() || !isValidPlate(plate)) { Alert.alert('Check the vehicle and plate number'); return; }
    if (!isValidSeats(n)) { Alert.alert('Seats must be between 1 and 12'); return; }
    if (!isValidTime(start) || !isValidTime(end)) { Alert.alert('Use 24-hour time, e.g. 07:30'); return; }
    if (days.length === 0) { Alert.alert('Choose at least one day'); return; }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Location is needed to set your start point'); return; }
    const { coords } = await Location.getCurrentPositionAsync({});

    const uid = auth().currentUser.uid;
    const user = (await db().collection('users').doc(uid).get()).data();
    const ref = db().collection('drivers').doc(uid);
    const existing = await ref.get();

    const data = {
      gender: user.gender, // copied here so Pink Cab matching needs one query
      vehicle: { make: make.trim(), plate: plate.trim().toUpperCase() },
      seatsTotal: n,
      seatsFree: n,
      timing: { start, end },
      days,
      home: new GeoPoint(coords.latitude, coords.longitude),
      geohash: geohashForLocation([coords.latitude, coords.longitude]),
    };

    try {
      if (existing.exists) {
        await ref.update(data);
      } else {
        await ref.set({ ...data, status: 'pending', docs: {}, strikes: 0, ratingAvg: 0, submittedAt: serverTime() });
      }
      navigation.navigate('DriverDocuments');
    } catch (e) {
      Alert.alert('Could not save', e.message);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.label}>Vehicle (make and model)</Text>
      <TextInput style={styles.input} value={make} onChangeText={setMake} placeholder="Suzuki Bolan" />
      <Text style={styles.label}>Plate number</Text>
      <TextInput style={styles.input} value={plate} onChangeText={setPlate} placeholder="PSH-1234" autoCapitalize="characters" />
      <Text style={styles.label}>Seats for passengers</Text>
      <TextInput style={styles.input} value={seats} onChangeText={setSeats} keyboardType="number-pad" />
      <Text style={styles.label}>Usual hours (start and end)</Text>
      <TextInput style={styles.input} value={start} onChangeText={setStart} />
      <TextInput style={styles.input} value={end} onChangeText={setEnd} />
      <Text style={styles.label}>Days</Text>
      {ALL_DAYS.map(d => (
        <Button key={d} title={days.includes(d) ? `✓ ${d}` : d} onPress={() => toggleDay(d)} />
      ))}
      <Text style={styles.muted}>Your current location is saved as your start point.</Text>
      <Button title="Save and continue" onPress={save} />
    </ScrollView>
  );
}

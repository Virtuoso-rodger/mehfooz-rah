import React, { useEffect, useState } from 'react';
import { Alert, Button, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { geohashForLocation } from 'geofire-common';
import { auth, db, GeoPoint, serverTime } from '../services/firebase';
import { isValidTime } from '../utils/validation';
import { PINK, styles } from './styles';

const PESHAWAR = { latitude: 34.0151, longitude: 71.5249, latitudeDelta: 0.12, longitudeDelta: 0.12 };
const ALL_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

// UC-04 steps 1–2: pickup, drop-off, timing, days and Pink Cab.
// Matching (steps 3–5) is Increment 3; see src/utils/matching.js.
export default function RiderHomeScreen() {
  const uid = auth().currentUser.uid;
  const [pickup, setPickup] = useState(null);
  const [dropoff, setDropoff] = useState(null);
  const [time, setTime] = useState('07:30');
  const [days, setDays] = useState(['mon', 'tue', 'wed', 'thu', 'fri']);
  const [pinkCab, setPinkCab] = useState(false);
  const [gender, setGender] = useState(null);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    db().collection('users').doc(uid).get().then(s => setGender(s.data().gender));
    return db().collection('routeRequests').where('riderId', '==', uid)
      .onSnapshot(q => setRequests(q.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, [uid]);

  // First tap sets pickup, second sets drop-off, third starts again.
  function onMapPress(e) {
    const c = e.nativeEvent.coordinate;
    if (!pickup || dropoff) { setPickup(c); setDropoff(null); } else { setDropoff(c); }
  }

  const toggleDay = d => setDays(ds => (ds.includes(d) ? ds.filter(x => x !== d) : [...ds, d]));

  async function submit() {
    if (!pickup || !dropoff) { Alert.alert('Tap the map to set pickup, then drop-off'); return; }
    if (!isValidTime(time)) { Alert.alert('Use 24-hour time, e.g. 07:30'); return; }
    if (days.length === 0) { Alert.alert('Choose at least one day'); return; }
    try {
      await db().collection('routeRequests').add({
        riderId: uid,
        pickup: new GeoPoint(pickup.latitude, pickup.longitude),
        dropoff: new GeoPoint(dropoff.latitude, dropoff.longitude),
        pickupGeohash: geohashForLocation([pickup.latitude, pickup.longitude]),
        time,
        days,
        pinkCab,
        status: 'open',
        createdAt: serverTime(),
      });
      Alert.alert('Request saved', 'We will show you verified drivers nearby.');
      setPickup(null); setDropoff(null);
    } catch (e) {
      Alert.alert('Could not save', e.message);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <MapView style={{ height: 280, borderRadius: 10 }} initialRegion={PESHAWAR} onPress={onMapPress}>
        {pickup && <Marker coordinate={pickup} title="Pickup" pinColor="green" />}
        {dropoff && <Marker coordinate={dropoff} title="Drop-off" pinColor="red" />}
      </MapView>
      <Text style={styles.muted}>{!pickup ? 'Tap to set pickup' : !dropoff ? 'Tap to set drop-off' : 'Both set. Tap again to restart.'}</Text>

      <Text style={styles.label}>Pickup time</Text>
      <TextInput style={styles.input} value={time} onChangeText={setTime} />
      <Text style={styles.label}>Days</Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        {ALL_DAYS.map(d => <Button key={d} title={days.includes(d) ? `✓${d}` : d} onPress={() => toggleDay(d)} />)}
      </View>

      {gender === 'female' && (
        <View style={[styles.card, styles.row]}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: PINK, fontWeight: '700' }}>Pink Cab</Text>
            <Text style={styles.muted}>Verified female drivers only</Text>
          </View>
          <Switch value={pinkCab} onValueChange={setPinkCab} />
        </View>
      )}

      <Button title="Request route" onPress={submit} color={PINK} />

      <Text style={[styles.label, { marginTop: 20 }]}>My requests</Text>
      {requests.map(r => (
        <View key={r.id} style={styles.card}>
          <Text>{r.time} · {r.days.join(', ')}{r.pinkCab ? ' · Pink Cab' : ''}</Text>
          <Text style={styles.muted}>Status: {r.status}</Text>
        </View>
      ))}
      <Button title="Log out" onPress={() => auth().signOut()} />
    </ScrollView>
  );
}

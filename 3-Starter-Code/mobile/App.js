import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { auth, db } from './src/services/firebase';
import PhoneLoginScreen from './src/screens/PhoneLoginScreen';
import RoleSelectScreen from './src/screens/RoleSelectScreen';
import DriverProfileScreen from './src/screens/DriverProfileScreen';
import DriverDocumentsScreen from './src/screens/DriverDocumentsScreen';
import DriverStatusScreen from './src/screens/DriverStatusScreen';
import RiderHomeScreen from './src/screens/RiderHomeScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still loading
  const [profile, setProfile] = useState(null);

  // Watch the login state.
  useEffect(() => auth().onAuthStateChanged(setUser), []);

  // Watch the user's profile so the app switches screens when a role is chosen.
  useEffect(() => {
    if (!user) { setProfile(null); return undefined; }
    return db().collection('users').doc(user.uid)
      .onSnapshot(snap => setProfile(snap.exists ? snap.data() : {}));
  }, [user]);

  if (user === undefined || (user && profile === null)) {
    return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" /></View>;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!user ? (
          <Stack.Screen name="Login" component={PhoneLoginScreen} options={{ title: 'Mehfooz Rah' }} />
        ) : !profile.role ? (
          <Stack.Screen name="RoleSelect" component={RoleSelectScreen} options={{ title: 'Welcome' }} />
        ) : profile.role === 'driver' ? (
          <>
            <Stack.Screen name="DriverStatus" component={DriverStatusScreen} options={{ title: 'My status' }} />
            <Stack.Screen name="DriverProfile" component={DriverProfileScreen} options={{ title: 'Driver details' }} />
            <Stack.Screen name="DriverDocuments" component={DriverDocumentsScreen} options={{ title: 'Documents' }} />
          </>
        ) : (
          <Stack.Screen name="RiderHome" component={RiderHomeScreen} options={{ title: 'Request a route' }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

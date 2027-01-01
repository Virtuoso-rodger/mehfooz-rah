// React Native Firebase reads its config from google-services.json,
// so no keys are needed here.
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';

export { auth, storage };
export const db = firestore;
export const serverTime = () => firestore.FieldValue.serverTimestamp();
export const GeoPoint = firestore.GeoPoint;

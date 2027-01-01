import { StyleSheet } from 'react-native';

export const PINK = '#C2185B';
export const NAVY = '#131B2A';

export const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 10, backgroundColor: '#fff' },
  h1: { fontSize: 22, fontWeight: '700', color: NAVY, marginBottom: 12 },
  label: { fontSize: 14, color: '#444', marginTop: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 14 },
  muted: { color: '#666' },
});

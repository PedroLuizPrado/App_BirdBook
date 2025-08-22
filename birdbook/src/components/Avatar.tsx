import React from 'react';
import { View, Text } from 'react-native';

function toInitials(input?: string) {
  if (!input) return 'U';
  const parts = input.trim().split(/\s+/).filter(Boolean);
  const a = parts[0]?.[0] ?? '';
  const b = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (a + b).toUpperCase() || 'U';
}
function hashCode(str: string) { let h = 0; for (let i=0;i<str.length;i++) h = (h<<5)-h+str.charCodeAt(i); return h|0; }
const PALETTE = ['#2E7D32','#00796B','#1565C0','#6A1B9A','#AD1457','#EF6C00','#00838F'];
function pickColor(key: string) { const h = Math.abs(hashCode(key)); return PALETTE[h % PALETTE.length]; }

export default function Avatar({ name, size = 56, style }: { name?: string; size?: number; style?: any }) {
  const letters = toInitials(name);
  const bg = pickColor(name || letters);
  return (
    <View style={[{ width: size, height: size, borderRadius: size/2, backgroundColor: bg, alignItems:'center', justifyContent:'center' }, style]}>
      <Text style={{ color:'#fff', fontWeight:'700', fontSize: size*0.42 }}>{letters}</Text>
    </View>
  );
}

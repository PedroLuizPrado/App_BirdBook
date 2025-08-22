import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

export const COLORS = {
  green: '#2E7D32',
  white: '#FFFFFF',
  gray100: '#F5F5F5',
  gray300: '#E0E0E0',
  gray600: '#757575',
  black: '#1A1A1A',
};

export function Card({ children, style }: any) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function PrimaryButton({ title, onPress, style }: any) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.btnPrimary, style]}>
      <Text style={styles.btnPrimaryText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function OutlineButton({ title, onPress, style }: any) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.btnOutline, style]}>
      <Text style={styles.btnOutlineText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function LabeledInput(props: any) {
  return <TextInput placeholderTextColor={COLORS.gray600} {...props} style={[styles.input, props.style]} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  btnPrimary: {
    backgroundColor: COLORS.green, borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 10,
  },
  btnPrimaryText: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  btnOutline: {
    backgroundColor: COLORS.white, borderColor: COLORS.green, borderWidth: 1, borderRadius: 10,
    paddingVertical: 12, alignItems: 'center', marginTop: 10,
  },
  btnOutlineText: { color: COLORS.green, fontWeight: '700', fontSize: 16 },
  input: {
    backgroundColor: COLORS.gray100, borderWidth: 1, borderColor: COLORS.gray300,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 10, fontSize: 16, color: COLORS.black,
  },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export interface ScheduleCardProps {
  componente: string;
  professor: string;
}

const ScheduleCard: React.FC<ScheduleCardProps> = ({
  componente,
  professor,
}) => {
  return (
    <View style={styles.card}>
      <Text style={styles.componente} numberOfLines={2}  ellipsizeMode="tail">
        {componente}
      </Text>
      <Text style={styles.professor} numberOfLines={2}>
        {professor}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '90%',        // ou 100% se preferir
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  componente: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111',
  },
  professor: {
    fontSize: 10,
    color: '#687076',
    marginTop: 2,
  },
});

export default ScheduleCard;

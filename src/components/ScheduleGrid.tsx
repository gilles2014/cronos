import React from 'react';
import { View, Text } from 'react-native';
import ScheduleCard from './ScheduleCard';

// Componente que renderiza a grade de horários

export interface ScheduleGridProps {
  // No futuro você pode receber uma lista de horários por props
  // horarios?: Horario[];
}

const ScheduleGrid: React.FC<ScheduleGridProps> = () => {
  return (
    <View style={{ flex: 1, padding: 8 }}>
      <Text style={{ marginBottom: 8 }}>Grade de Horários</Text>
      <ScheduleCard componente="—" professor="—" />
    </View>
  );
};

export default ScheduleGrid;


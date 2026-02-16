import { useFocusEffect } from '@react-navigation/native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import ScheduleCard from '../components/ScheduleCard';
import { getProfessores } from '../services/professorService';

import { Horario } from '../models/Horario';
import { Turma } from '../models/Turma';
import {
  getHorariosPorTurma,
  swapHorarios,
  updateHorario,
} from '../services/horarioService';
import { generateSchedule } from '../services/scheduleAI';
import { getTurmas } from '../services/turmaService';

const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];

const SLOT_ROWS: { slot: number; label: string; time: string }[] = [
  { slot: 1, label: '1', time: '7:00 - 8:00' },
  { slot: 2, label: '2', time: '8:00 - 9:00' },
  { slot: 0, label: '-', time: 'Intervalo' },
  { slot: 3, label: '3', time: '9:20 - 10:20' },
  { slot: 4, label: '4', time: '10:20 - 11:20' },
  { slot: 5, label: '5', time: '11:20 - 12:20' },
  { slot: 0, label: '-', time: 'Almoço' },
  { slot: 6, label: '6', time: '13:20 - 14:20' },
  { slot: 7, label: '7', time: '14:20 - 15:20' },
  { slot: 8, label: '8', time: '15:20 - 16:20' },
];

const LABEL_COL_WIDTH = 80;

type CellRect = { x: number; y: number; width: number; height: number };

function findCellAt(
  cellRects: Record<string, CellRect>,
  px: number,
  py: number
): { dia: string; slot: number } | null {
  for (const key of Object.keys(cellRects)) {
    const r = cellRects[key];
    if (
      px >= r.x &&
      px <= r.x + r.width &&
      py >= r.y &&
      py <= r.y + r.height
    ) {
      const [dia, slotStr] = key.split('-');
      return { dia, slot: parseInt(slotStr, 10) };
    }
  }
  return null;
}

export default function HorarioScreen() {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const DIAS_COUNT = DIAS.length;

  const availableWidth = width - LABEL_COL_WIDTH - 32;
  const dynamicCellWidth = isLandscape
    ? availableWidth / DIAS_COUNT
    : 120;

  const dynamicCellHeight = isLandscape ? 90 : 70;

  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [turmaSelecionada, setTurmaSelecionada] = useState<Turma | null>(null);
  const [comboAberto, setComboAberto] = useState(false);
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [professores, setProfessores] = useState<{ id: string; nome: string }[]>([]);
  const [cellRects, setCellRects] = useState<Record<string, CellRect>>({});

  const loadTurmas = useCallback(async () => {
    const lista = await getTurmas();
  
    setTurmas(lista);
  
    setTurmaSelecionada((current) => {
      // mantém a atual se ainda existir
      if (current && lista.find(t => t.id === current.id)) {
        return current;
      }
  
      // senão pega a primeira
      return lista.length > 0 ? lista[0] : null;
    });
  }, []);
  

  // ✅ Atualiza turmas ao voltar para a tela
  useFocusEffect(
    useCallback(() => {
      loadTurmas();
    }, [loadTurmas])
  );
  

  useEffect(() => {
    if (!turmaSelecionada) {
      setHorarios([]);
      return;
    }
  
    getHorariosPorTurma(turmaSelecionada.id).then((lista) => {
      setHorarios(lista);
    });
  
  }, [turmaSelecionada]);
  

  useEffect(() => {
    if (!turmaSelecionada) {
      setHorarios([]);
      return;
    }
    getHorariosPorTurma(turmaSelecionada.id).then(setHorarios);
  }, [turmaSelecionada]);

  useEffect(() => {
    const loadProfessores = async () => {
      const lista = await getProfessores();
      setProfessores(
        lista.map((p) => ({
          id: p.id,
          nome: p.nome,
        }))
      );
    };
  
    loadProfessores();
  }, []);
  

  const getProfessorNome = (id: string) =>
    professores.find((p) => p.id === id)?.nome ?? '—';

  const handleGerar = async () => {
    if (!turmaSelecionada) return;
  
    await generateSchedule(turmaSelecionada.id);
  
    // Agora busca depois de salvar garantidamente
    const listaAtualizada = await getHorariosPorTurma(
      turmaSelecionada.id
    );
  
    setHorarios([...listaAtualizada]);
  
    Toast.show({
      type: 'success',
      text1: 'Horário gerado!',
    });
  };
  
  

  // ================= PDF =================
  const handleGerarPDF = async () => {
    if (!turmaSelecionada) return;

    const hoje = new Date().toLocaleDateString('pt-BR');

    const html = `
      <html>
        <head>
          <style>
            @page { size: A4 landscape; margin: 20mm; }
            body { font-family: Arial; }
            h1 { text-align:center; margin-bottom:4px; }
            .sub { text-align:center; margin-bottom:20px; color:#555; }
            table { width:100%; border-collapse:collapse; font-size:12px; }
            th { background:#0a7ea4; color:white; padding:8px; border:1px solid #ddd; }
            td { border:1px solid #ddd; padding:6px; vertical-align:top; }
            .slot { background:#f2f2f2; font-weight:bold; width:140px; }
          </style>
        </head>
        <body>
          <h1>Horário Escolar</h1>
          <div class="sub">
            Turma: <strong>${turmaSelecionada.nome}</strong> |
            Gerado em: ${hoje}
          </div>
          <table>
            <tr>
              <th>Slot</th>
              ${DIAS.map((d) => `<th>${d}</th>`).join('')}
            </tr>
            ${SLOT_ROWS.filter(r => r.slot !== 0).map(r => `
              <tr>
                <td class="slot">${r.label}<br/>${r.time}</td>
                ${DIAS.map(d => {
                  const h = horarios.find(
                    (hor) => hor.dia === d && hor.slot === r.slot
                  );
                  return `<td>${
                    h ? `<strong>${h.componente}</strong><br/>${getProfessorNome(h.professorId)}` : ''
                  }</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </table>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  };

  const cellRefs = useRef<Record<string, View | null>>({});

  const handleCellLayout = (key: string) => () => {
    const ref = cellRefs.current[key];
    if (ref && typeof ref !== 'function') {
      (ref as View).measureInWindow((x, y, width, height) => {
        setCellRects((prev) => ({
          ...prev,
          [key]: { x, y, width, height },
        }));
      });
    }
  };

  const horarioEm = (dia: string, slot: number) =>
    horarios.find((h) => h.dia === dia && h.slot === slot);

  

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.combo}
          onPress={() => setComboAberto(true)}
        >
          <Text style={styles.comboTexto} numberOfLines={1}>
            {turmaSelecionada?.nome ?? 'Selecione a turma'}
          </Text>
          <Text style={styles.comboSeta}>▼</Text>
        </TouchableOpacity>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            style={[
              styles.botaoGerar,
              !turmaSelecionada && styles.botaoGerarDisabled,
            ]}
            onPress={handleGerar}
            disabled={!turmaSelecionada}
          >
            <Text style={styles.botaoGerarTexto}>Gerar horário</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.botaoGerar,
              !turmaSelecionada && styles.botaoGerarDisabled,
              { backgroundColor: '#2e7d32' }
,
            ]}
            onPress={handleGerarPDF}
            disabled={!turmaSelecionada}
          >
            <Text style={styles.botaoGerarTexto}>PDF</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal style={styles.scrollH}>
        <ScrollView style={styles.scrollV}>

              <View style={styles.grid}>
                {/* Cabeçalho */}
                <View style={styles.row}>
                  <View style={[styles.cellLabel, styles.headerCell]}>
                    <Text style={styles.headerText}>Slot</Text>
                    <Text style={styles.headerSub}>Horário</Text>
                  </View>

                  {DIAS.map((dia) => (
                    <View
                      key={dia}
                      style={[
                        styles.cell,
                        styles.headerCell,
                        {
                          width: dynamicCellWidth,
                          minHeight: dynamicCellHeight,
                        },
                      ]}
                    >
                      <Text style={styles.headerText}>{dia}</Text>
                    </View>
                  ))}
                </View>

                {/* Linhas */}
                {SLOT_ROWS.map((r, rowIdx) => {
                  if (r.slot === 0) {
                    return (
                      <View key={`sep-${rowIdx}`} style={styles.sepRow}>
                        <View style={styles.sepLabel}>
                          <Text style={styles.sepText}>{r.label}</Text>
                          <Text style={styles.sepTime}>{r.time}</Text>
                        </View>
                        <View style={styles.sepLine} />
                      </View>
                    );
                  }

                  return (
                    <View key={`row-${r.slot}`} style={styles.row}>
                      <View style={[styles.cellLabel, styles.slotCell]}>
                        <Text style={styles.slotNum}>{r.label}</Text>
                        <Text style={styles.slotTime}>{r.time}</Text>
                      </View>

                      {DIAS.map((dia) => {
                        const h = horarioEm(dia, r.slot);
                        const cellKey = `${dia}-${r.slot}`;

                        return (
                          <View
                            key={cellKey}
                            ref={(ref) => {
                              cellRefs.current[cellKey] = ref;
                            }}
                            style={[
                              styles.cell,
                              {
                                width: dynamicCellWidth,
                                minHeight: dynamicCellHeight,
                              },
                            ]}
                            onLayout={handleCellLayout(cellKey)}
                          >
                            {h && (
                              <DraggableCard
                                horario={h}
                                professorNome={getProfessorNome(h.professorId)}
                                turmaId={turmaSelecionada?.id ?? ''}
                                cellRects={cellRects}
                                horarios={horarios}
                                onMove={() => {
                                  getHorariosPorTurma(
                                    turmaSelecionada!.id
                                  ).then(setHorarios);
                                }}
                              />
                            )}
                          </View>
                        );
                      })}
                    </View>
                  );
                })}
              </View>
              </ScrollView>
      </ScrollView>



      <Modal
        visible={comboAberto}
        transparent
        animationType="fade"
        onRequestClose={() => setComboAberto(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setComboAberto(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>Selecione a turma</Text>
            {turmas.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[
                  styles.modalItem,
                  turmaSelecionada?.id === t.id && styles.modalItemSel,
                ]}
                onPress={() => {
                  setTurmaSelecionada(t);
                  setComboAberto(false);
                }}
              >
                <Text style={styles.modalItemText}>{t.nome}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

function DraggableCard({
  horario,
  professorNome,
  turmaId,
  cellRects,
  horarios,
  onMove,
}: any) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const finishDrag = useCallback(
    (absX: number, absY: number) => {
      const target = findCellAt(cellRects, absX, absY);
      if (!target) {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        return;
      }

      const ocupante = horarios.find(
        (h: Horario) => h.dia === target.dia && h.slot === target.slot
      );

      if (ocupante) {
        swapHorarios(horario.id, ocupante.id).then(onMove);
      } else {
        updateHorario(horario.id, {
          dia: target.dia,
          slot: target.slot,
        }).then(onMove);
      }

      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
    },
    [horario, cellRects, horarios, onMove]
  );

  const gesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateX.value = startX.value + e.translationX;
      translateY.value = startY.value + e.translationY;
    })
    .onEnd((e) => {
      'worklet';
      runOnJS(finishDrag)(e.absoluteX, e.absoluteY);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.dragWrapper, animatedStyle]}>
        <ScheduleCard
          componente={horario.componente}
          professor={professorNome}
        />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  combo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#f8f9fa',
  },
  comboTexto: {
    flex: 1,
    fontSize: 16,
    color: '#111',
  },
  comboSeta: {
    fontSize: 10,
    color: '#687076',
  },
  botaoGerar: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  botaoGerarDisabled: {
    backgroundColor: '#ccc',
  },
  botaoGerarTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollH: { flex: 1 },
  scrollV: { flex: 1 },
  grid: { flexDirection: 'column' },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  cellLabel: {
    width: LABEL_COL_WIDTH,
    padding: 6,
    justifyContent: 'center',
  },
  cell: {
    padding: 6,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    backgroundColor: '#fff',
  },
  headerCell: {
    backgroundColor: '#e8f4f8',
  },
  headerText: {
    fontSize: 13,
    fontWeight: '600',
  },
  headerSub: {
    fontSize: 10,
    color: '#687076',
  },
  slotCell: {
    backgroundColor: '#f5f5f5',
  },
  slotNum: {
    fontSize: 13,
    fontWeight: '600',
  },
  slotTime: {
    fontSize: 10,
    color: '#687076',
  },
  sepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  sepLabel: {
    width: LABEL_COL_WIDTH,
    alignItems: 'center',
  },
  sepText: {
    fontSize: 11,
    color: '#999',
  },
  sepTime: {
    fontSize: 10,
    color: '#999',
  },
  sepLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e0e0',
    marginLeft: 4,
  },
  dragWrapper: {
    alignSelf: 'center', // largura automática
    paddingVertical: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    width: '100%',
    maxWidth: 320,
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  modalItem: {
    padding: 14,
    borderRadius: 8,
  },
  modalItemSel: {
    backgroundColor: '#e8f4f8',
  },
  modalItemText: {
    fontSize: 16,
  },
});
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getComponentes,
  addComponente,
  updateComponente,
  deleteComponente,
} from '../services/componenteService';
import { getProfessores } from '../services/professorService';
import { Componente } from '../models/Componente';
import { Professor } from '../models/Professor';

const CadastroComponente: React.FC = () => {
  const [nome, setNome] = useState('');
  const [professorId, setProfessorId] = useState<string>('');
  const [cargaHoraria, setCargaHoraria] = useState('');
  const [componentes, setComponentes] = useState<Componente[]>([]);
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [selecionado, setSelecionado] = useState<Componente | null>(null);
  const [comboAberto, setComboAberto] = useState(false);

  useEffect(() => {
    carregar();
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  async function carregar() {
    const [listComp, listProf] = await Promise.all([
      getComponentes(),
      getProfessores(),
    ]);
    setComponentes(listComp);
    setProfessores(listProf);
  }

  function selecionarComponente(c: Componente) {
    setSelecionado(c);
    setNome(c.nome);
    setProfessorId(c.professorId);
    setCargaHoraria(String(c.cargaHoraria ?? 1));
  }

  function limparSelecao() {
    setSelecionado(null);
    setNome('');
    setProfessorId('');
    setCargaHoraria('');
  }

  async function handleSalvar() {
    const n = nome.trim();
    const carga = parseInt(cargaHoraria, 10);
    if (!n || !professorId) return;
    if (isNaN(carga) || carga < 1) return;

    const dados = { nome: n, professorId, cargaHoraria: carga };

    if (selecionado) {
      await updateComponente(selecionado.id, dados);
      limparSelecao();
    } else {
      await addComponente(dados);
      setNome('');
      setProfessorId('');
      setCargaHoraria('');
    }
    await carregar();
  }

  async function handleExcluir() {
    if (!selecionado) return;
    await deleteComponente(selecionado.id);
    limparSelecao();
    await carregar();
  }

  const professorNome = professores.find((p) => p.id === professorId)?.nome ?? 'Selecione o professor';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Nome do componente"
            value={nome}
            onChangeText={setNome}
            placeholderTextColor="#9BA1A6"
          />

          <TextInput
            style={styles.input}
            placeholder="Carga horária (hrs)"
            value={cargaHoraria}
            onChangeText={(v) => setCargaHoraria(v.replace(/\D/g, ''))}
            keyboardType="numeric"
            placeholderTextColor="#9BA1A6"
          />

          <TouchableOpacity
            style={styles.combo}
            onPress={() => setComboAberto(true)}
          >
            <Text
              style={[styles.comboTexto, !professorId && styles.comboPlaceholder]}
              numberOfLines={1}
            >
              {professorNome}
            </Text>
            <Text style={styles.comboSeta}>▼</Text>
          </TouchableOpacity>

          <View style={styles.botoes}>
            <TouchableOpacity
              style={[styles.botao, styles.botaoSalvar]}
              onPress={handleSalvar}
            >
              <Text style={styles.botaoTexto}>Salvar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.botao, styles.botaoExcluir]}
              onPress={handleExcluir}
              disabled={!selecionado}
            >
              <Text
                style={[
                  styles.botaoTexto,
                  !selecionado && styles.botaoDesabilitado,
                ]}
              >
                Excluir
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.tituloLista}>Componentes cadastrados</Text>
        {componentes.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.itemLista,
              selecionado?.id === item.id && styles.itemSelecionado,
            ]}
            onPress={() => selecionarComponente(item)}
          >
            <Text style={styles.itemTexto}>{item.nome}</Text>
            <Text style={styles.itemSub}>
              {professores.find((p) => p.id === item.professorId)?.nome ?? '—'} • {item.cargaHoraria ?? 1}h
            </Text>
          </TouchableOpacity>
        ))}
        {componentes.length === 0 && (
          <Text style={styles.listaVazia}>Nenhum componente cadastrado</Text>
        )}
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
            <Text style={styles.modalTitulo}>Selecione o professor</Text>
            {professores.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.modalItem,
                  professorId === p.id && styles.modalItemSel,
                ]}
                onPress={() => {
                  setProfessorId(p.id);
                  setComboAberto(false);
                }}
              >
                <Text style={styles.modalItemText}>{p.nome}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingTop: 24, paddingBottom: 40 },
  form: { marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 12,
  },
  combo: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f8f9fa',
    marginBottom: 16,
  },
  comboTexto: { flex: 1, fontSize: 16, color: '#111' },
  comboPlaceholder: { color: '#9BA1A6' },
  comboSeta: { fontSize: 10, color: '#687076' },
  botoes: { flexDirection: 'row', gap: 12 },
  botao: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  botaoSalvar: { backgroundColor: '#0a7ea4' },
  botaoExcluir: { backgroundColor: '#dc3545' },
  botaoTexto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  botaoDesabilitado: { opacity: 0.5 },
  tituloLista: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#111',
  },
  itemLista: {
    padding: 14,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  itemSelecionado: {
    borderColor: '#0a7ea4',
    backgroundColor: '#e8f4f8',
  },
  itemTexto: { fontSize: 16, color: '#111' },
  itemSub: { fontSize: 12, color: '#687076', marginTop: 4 },
  listaVazia: {
    color: '#687076',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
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
    color: '#111',
  },
  modalItem: { padding: 14, borderRadius: 8 },
  modalItemSel: { backgroundColor: '#e8f4f8' },
  modalItemText: { fontSize: 16, color: '#111' },
});

export default CadastroComponente;

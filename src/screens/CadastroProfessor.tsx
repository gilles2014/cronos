import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  getProfessores,
  addProfessor,
  updateProfessor,
  deleteProfessor,
} from '../services/professorService';
import { getTurmas } from '../services/turmaService';
import { Professor } from '../models/Professor';
import { Turma } from '../models/Turma';

const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];

const CadastroProfessor: React.FC = () => {
  const [nome, setNome] = useState('');
  const [cargaHoraria, setCargaHoraria] = useState('');
  const [disponibilidade, setDisponibilidade] = useState<string[]>([]);
  const [turmaIds, setTurmaIds] = useState<string[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [selecionado, setSelecionado] = useState<Professor | null>(null);
  const [modalTurmasAberto, setModalTurmasAberto] = useState(false);

  useEffect(() => {
    carregarProfessores();
  }, []);

  useFocusEffect(
    useCallback(() => {
      getTurmas().then(setTurmas);
      getProfessores().then(setProfessores);
    }, [])
  );

  async function carregarProfessores() {
    const lista = await getProfessores();
    setProfessores(lista);
  }

  function selecionarProfessor(prof: Professor) {
    setSelecionado(prof);
    setNome(prof.nome);
    setCargaHoraria(String(prof.cargaHoraria));
    setDisponibilidade(prof.disponibilidade || []);
    setTurmaIds(prof.turmaIds || []);
  }

  function limparSelecao() {
    setSelecionado(null);
    setNome('');
    setCargaHoraria('');
    setDisponibilidade([]);
    setTurmaIds([]);
  }

  function toggleDisponibilidade(dia: string) {
    setDisponibilidade((prev) =>
      prev.includes(dia) ? prev.filter((d) => d !== dia) : [...prev, dia]
    );
  }

  function toggleTurma(turmaId: string) {
    setTurmaIds((prev) =>
      prev.includes(turmaId)
        ? prev.filter((id) => id !== turmaId)
        : [...prev, turmaId]
    );
  }

  async function handleSalvar() {
    const n = nome.trim();
    const carga = parseInt(cargaHoraria, 10);

    if (!n) return;
    if (isNaN(carga) || carga < 0) return;

    const dados = {
      nome: n,
      cargaHoraria: carga,
      disponibilidade: [...disponibilidade],
      turmaIds: [...turmaIds],
    };

    if (selecionado) {
      await updateProfessor(selecionado.id, dados);
      limparSelecao();
    } else {
      await addProfessor(dados);
      setNome('');
      setCargaHoraria('');
      setDisponibilidade([]);
      setTurmaIds([]);
    }
    await carregarProfessores();
  }

  async function handleExcluir() {
    if (!selecionado) return;
    await deleteProfessor(selecionado.id);
    limparSelecao();
    await carregarProfessores();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Nome"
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

            <Text style={styles.label}>Disponibilidade</Text>
            <View style={styles.diasContainer}>
              {DIAS.map((dia) => {
                const ativo = disponibilidade.includes(dia);
                return (
                  <TouchableOpacity
                    key={dia}
                    style={[styles.diaChip, ativo && styles.diaChipAtivo]}
                    onPress={() => toggleDisponibilidade(dia)}
                  >
                    <Text
                      style={[styles.diaTexto, ativo && styles.diaTextoAtivo]}
                    >
                      {dia}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.botaoTurma}
              onPress={() => setModalTurmasAberto(true)}
            >
              <Text style={styles.botaoTurmaTexto}>
                Turma ({turmaIds.length} selecionada{turmaIds.length !== 1 ? 's' : ''})
              </Text>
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

          <Text style={styles.tituloLista}>Professores cadastrados</Text>
          {professores.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.itemLista,
                selecionado?.id === item.id && styles.itemSelecionado,
              ]}
              onPress={() => selecionarProfessor(item)}
            >
              <Text style={styles.itemTexto}>{item.nome}</Text>
            </TouchableOpacity>
          ))}
          {professores.length === 0 && (
            <Text style={styles.listaVazia}>Nenhum professor cadastrado</Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={modalTurmasAberto}
        transparent
        animationType="fade"
        onRequestClose={() => setModalTurmasAberto(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalTurmasAberto(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitulo}>Enturmar professor</Text>
            <Text style={styles.modalSub}>Selecione as turmas em que atua:</Text>
            {turmas.map((t) => {
              const ativo = turmaIds.includes(t.id);
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.modalItem, ativo && styles.modalItemSel]}
                  onPress={() => toggleTurma(t.id)}
                >
                  <Text style={styles.modalItemText}>{t.nome}</Text>
                </TouchableOpacity>
              );
            })}
            {turmas.length === 0 && (
              <Text style={styles.hint}>Cadastre turmas primeiro</Text>
            )}
            <TouchableOpacity
              style={styles.modalFechar}
              onPress={() => setModalTurmasAberto(false)}
            >
              <Text style={styles.modalFecharTexto}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1 },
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
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 8,
  },
  diasContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  diaChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  diaChipAtivo: {
    backgroundColor: '#e8f4f8',
    borderColor: '#0a7ea4',
  },
  diaTexto: { fontSize: 14, color: '#687076' },
  diaTextoAtivo: { color: '#0a7ea4', fontWeight: '600' },
  botaoTurma: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f8f9fa',
    marginBottom: 16,
  },
  botaoTurmaTexto: { fontSize: 16, color: '#111' },
  botoes: { flexDirection: 'row', gap: 12, marginTop: 4 },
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
    maxHeight: '80%',
  },
  modalTitulo: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
    color: '#111',
  },
  modalSub: {
    fontSize: 14,
    color: '#687076',
    marginBottom: 16,
  },
  modalItem: { padding: 14, borderRadius: 8 },
  modalItemSel: { backgroundColor: '#e8f4f8' },
  modalItemText: { fontSize: 16, color: '#111' },
  modalFechar: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#0a7ea4',
    borderRadius: 8,
    alignItems: 'center',
  },
  modalFecharTexto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  hint: {
    fontSize: 14,
    color: '#9BA1A6',
    fontStyle: 'italic',
    marginTop: 8,
  },
});

export default CadastroProfessor;

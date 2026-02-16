import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getTurmas, addTurma, updateTurma, deleteTurma } from '../services/turmaService';
import { Turma } from '../models/Turma';

const CadastroTurma: React.FC = () => {
  const [nome, setNome] = useState('');
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [selecionada, setSelecionada] = useState<Turma | null>(null);

  useEffect(() => {
    carregarTurmas();
  }, []);

  async function carregarTurmas() {
    const lista = await getTurmas();
    setTurmas(lista);
  }

  function selecionarTurma(turma: Turma) {
    setSelecionada(turma);
    setNome(turma.nome);
  }

  function limparSelecao() {
    setSelecionada(null);
    setNome('');
  }

  async function handleSalvar() {
    const n = nome.trim();
    if (!n) return;

    if (selecionada) {
      await updateTurma(selecionada.id, n);
      limparSelecao();
    } else {
      await addTurma(n);
      setNome('');
    }
    await carregarTurmas();
  }

  async function handleExcluir() {
    if (!selecionada) return;
    await deleteTurma(selecionada.id);
    limparSelecao();
    await carregarTurmas();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Nome da turma"
          value={nome}
          onChangeText={setNome}
          placeholderTextColor="#9BA1A6"
        />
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
            disabled={!selecionada}
          >
            <Text style={[styles.botaoTexto, !selecionada && styles.botaoDesabilitado]}>
              Excluir
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.tituloLista}>Turmas cadastradas</Text>
      <FlatList
        data={turmas}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.itemLista,
              selecionada?.id === item.id && styles.itemSelecionado,
            ]}
            onPress={() => selecionarTurma(item)}
          >
            <Text style={styles.itemTexto}>{item.nome}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.listaVazia}>Nenhuma turma cadastrada</Text>
        }
      />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 24,
  },
  form: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  botoes: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  botao: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  botaoSalvar: {
    backgroundColor: '#0a7ea4',
  },
  botaoExcluir: {
    backgroundColor: '#dc3545',
  },
  botaoTexto: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  botaoDesabilitado: {
    opacity: 0.5,
  },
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
  itemTexto: {
    fontSize: 16,
    color: '#111',
  },
  listaVazia: {
    color: '#687076',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
  },
});

export default CadastroTurma;

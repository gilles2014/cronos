import uuid from 'react-native-uuid';
import { Componente } from '../models/Componente';
import { getData, saveData } from '../storage/storage';

const KEY = 'COMPONENTES';

export async function getComponentes(): Promise<Componente[]> {
  const data = await getData<Componente[]>(KEY);
  return Array.isArray(data) ? data : [];
}

export async function addComponente(
  dados: Omit<Componente, 'id'>
): Promise<void> {
  const lista = await getComponentes();
  const novo: Componente = { ...dados, id: uuid.v4().toString() };
  lista.push(novo);
  await saveData(KEY, lista);
}

export async function updateComponente(
  id: string,
  dados: Partial<Omit<Componente, 'id'>>
): Promise<void> {
  const lista = await getComponentes();
  const index = lista.findIndex((c) => c.id === id);
  if (index >= 0) {
    lista[index] = { ...lista[index], ...dados };
    await saveData(KEY, lista);
  }
}

export async function deleteComponente(id: string): Promise<void> {
  const lista = await getComponentes();
  const novaLista = lista.filter((c) => c.id !== id);
  await saveData(KEY, novaLista);
}

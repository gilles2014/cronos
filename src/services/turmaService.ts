import { Turma } from "../models/Turma";
import { getData, saveData } from "../storage/storage";

const KEY = "TURMAS";

export async function getTurmas(): Promise<Turma[]> {
    const data = await getData<Turma[]>(KEY);
    return Array.isArray(data) ? data : [];
  }

export async function addTurma(nome: string): Promise<Turma> {
  const lista = await getTurmas();
  const novaTurma: Turma = {
    id: Date.now().toString(),
    nome,
  };
  lista.push(novaTurma);
  await saveData(KEY, lista);
  return novaTurma;
}

export async function updateTurma(id: string, nome: string): Promise<void> {
  const lista = await getTurmas();
  const index = lista.findIndex((t) => t.id === id);
  if (index >= 0) {
    lista[index] = { ...lista[index], nome };
    await saveData(KEY, lista);
  }
}

export async function deleteTurma(id: string): Promise<void> {
  const lista = await getTurmas();
  const novaLista = lista.filter((t) => t.id !== id);
  await saveData(KEY, novaLista);
}

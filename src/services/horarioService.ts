import { Horario } from "../models/Horario";
import { getData, saveData } from "../storage/storage";

const KEY = "HORARIOS";

export async function getHorarios(): Promise<Horario[]> {
  const data = await getData<Horario[]>(KEY);
  return Array.isArray(data) ? data : [];
}

export async function getHorariosPorTurma(turmaId: string): Promise<Horario[]> {
  const todos = await getHorarios();
  return todos.filter((h) => h.turmaId === turmaId);
}

export async function saveHorarios(lista: Horario[]): Promise<void> {
  await saveData(KEY, lista);
}

export async function updateHorario(id: string, updates: Partial<Horario>): Promise<void> {
  const lista = await getHorarios();
  const index = lista.findIndex((h) => h.id === id);
  if (index >= 0) {
    lista[index] = { ...lista[index], ...updates };
    await saveData(KEY, lista);
  }
}

export async function swapHorarios(
  idA: string,
  idB: string
): Promise<void> {
  const lista = await getHorarios();
  const idxA = lista.findIndex((h) => h.id === idA);
  const idxB = lista.findIndex((h) => h.id === idB);
  if (idxA < 0 || idxB < 0) return;

  const a = lista[idxA];
  const b = lista[idxB];
  lista[idxA] = { ...a, dia: b.dia, slot: b.slot };
  lista[idxB] = { ...b, dia: a.dia, slot: a.slot };
  await saveData(KEY, lista);
}

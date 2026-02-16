import uuid from "react-native-uuid";
import { Professor } from "../models/Professor";
import { getData, saveData } from "../storage/storage";

const KEY = "PROFESSORES";

export async function getProfessores(): Promise<Professor[]> {
  const data = await getData<Professor[]>(KEY);
  return Array.isArray(data) ? data : [];
}

export async function addProfessor(prof: Omit<Professor, "id">): Promise<void> {
  const lista = await getProfessores();
  const novo: Professor = { ...prof, id: uuid.v4().toString() };
  lista.push(novo);
  await saveData(KEY, lista);
}

export async function updateProfessor(id: string, dados: Partial<Omit<Professor, "id">>): Promise<void> {
  const lista = await getProfessores();
  const index = lista.findIndex((p) => p.id === id);
  if (index >= 0) {
    lista[index] = { ...lista[index], ...dados };
    await saveData(KEY, lista);
  }
}

export async function deleteProfessor(id: string): Promise<void> {
  const lista = await getProfessores();
  const novaLista = lista.filter((p) => p.id !== id);
  await saveData(KEY, novaLista);
}

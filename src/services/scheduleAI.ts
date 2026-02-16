import { Horario } from '../models/Horario';
import { getComponentes } from './componenteService';
import { getHorarios, saveHorarios } from './horarioService';
import { getProfessores } from './professorService';

const dias: string[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
const slots: number[] = [1, 2, 3, 4, 5, 6, 7, 8];

export async function generateSchedule(turmaId: string): Promise<void> {
  const [todosProfessores, todosComponentes] = await Promise.all([
    getProfessores(),
    getComponentes(),
  ]);

  const profPorId = new Map(todosProfessores.map((p) => [p.id, p]));

  const componentesFiltrados = todosComponentes.filter((c) => {
    const prof = profPorId.get(c.professorId);
    if (!prof) return false;
    if (!prof.turmaIds || prof.turmaIds.length === 0) return true;
    return prof.turmaIds.includes(turmaId);
  });

  const slotsPorProfessor = new Map<string, number>();
  const novosHorarios: Horario[] = [];

  for (const comp of componentesFiltrados) {
    const prof = profPorId.get(comp.professorId);
    if (!prof) continue;

    const cargaComp = comp.cargaHoraria ?? 1;
    let slotsAtribuidos = 0;

    const diasDisponiveis = dias.filter((d) =>
      prof.disponibilidade.includes(d)
    );

    let tentativas = 0;
    const LIMITE_TENTATIVAS = 300;

    // 🔵 FASE 1 — tenta sem conflito
    while (
      slotsAtribuidos < cargaComp &&
      tentativas < LIMITE_TENTATIVAS
    ) {
      tentativas++;

      let conseguiuInserir = false;

      for (const dia of diasDisponiveis) {
        if (slotsAtribuidos >= cargaComp) break;

        // 🔒 Limite de 4 da mesma disciplina no mesmo dia
        const countCompDia = novosHorarios.filter(
          (h) => h.dia === dia && h.componente === comp.nome
        ).length;

        if (countCompDia >= 4) continue;

        for (const slot of slots) {
          if (slotsAtribuidos >= cargaComp) break;

          const conflito = novosHorarios.find(
            (h) => h.dia === dia && h.slot === slot
          );

          if (!conflito) {
            novosHorarios.push({
              id: Date.now().toString() + Math.random(),
              turmaId,
              professorId: prof.id,
              componente: comp.nome,
              dia,
              slot,
              conflito: false,
            });

            slotsAtribuidos++;
            conseguiuInserir = true;
            break;
          }
        }
      }

      // Se percorreu tudo e não conseguiu inserir, encerra fase 1
      if (!conseguiuInserir) break;
    }

    // 🔴 FASE 2 — força inserção com conflito
    while (slotsAtribuidos < cargaComp) {
      const dia = dias[Math.floor(Math.random() * dias.length)];
      const slot = slots[Math.floor(Math.random() * slots.length)];

      novosHorarios.push({
        id: Date.now().toString() + Math.random(),
        turmaId,
        professorId: prof.id,
        componente: comp.nome,
        dia,
        slot,
        conflito: true, // 🔥 marcado para ajuste manual
      });

      slotsAtribuidos++;
    }

    // Controle opcional da carga total do professor
    const usadosProf = slotsPorProfessor.get(prof.id) ?? 0;
    slotsPorProfessor.set(prof.id, usadosProf + cargaComp);
  }

  const todos = await getHorarios();

  const novos = [
    ...todos.filter((h) => h.turmaId !== turmaId),
    ...novosHorarios,
  ];

  await saveHorarios(novos);
}

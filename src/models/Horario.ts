export interface Horario {
    id: string;
    turmaId: string;
    professorId: string;
    componente: string;
    dia: string;
    slot: number;
    conflito?: boolean;
  }
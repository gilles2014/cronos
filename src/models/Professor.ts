export interface Professor {
  id: string;
  nome: string;
  disponibilidade: string[];
  cargaHoraria: number;
  turmaIds?: string[];
}


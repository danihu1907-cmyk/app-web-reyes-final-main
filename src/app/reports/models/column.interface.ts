export interface Column {
  campo: string;
  titulo: string;
  tipo?: 'texto' | 'numero' | 'moneda' | 'fecha';
}

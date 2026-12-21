export interface Suscripcion {
  id: string;
  tarjetaId: string;
  nombre: string;
  montoCentavos: number;
  diaCobro: number;
  fechaInicio: string; // YYYY-MM-DD, fecha local
  fechaFin?: string; // YYYY-MM-DD, inclusiva
  activa: boolean;
}

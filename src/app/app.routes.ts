import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Resumen mensual | Card Control',
    loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard),
  },
  {
    path: 'tarjetas/:id/editar',
    title: 'Administrar tarjeta | Card Control',
    loadComponent: () => import('./features/tarjetas/pages/tarjeta-editar-page').then(m => m.TarjetaEditarPage),
  },
  {
    path: 'tarjetas',
    title: 'Tarjetas | Card Control',
    loadComponent: () => import('./features/tarjetas/tarjetas-page').then(m => m.TarjetasPage),
  },
  {
    path: 'movimientos',
    title: 'Movimientos | Card Control',
    loadComponent: () => import('./features/movimientos/movimientos-page').then(m => m.MovimientosPage),
  },
  {
    path: 'msi',
    title: 'MSI | Card Control',
    loadComponent: () => import('./features/meses-sin-intereses/msi-page').then(m => m.MsiPage),
  },
  {
    path: 'saldos-iniciales',
    title: 'Saldos iniciales | Card Control',
    loadComponent: () =>
      import('./features/saldos-iniciales/pages/saldos-iniciales-page').then(m => m.SaldosInicialesPage),
  },
  {
    path: 'suscripciones',
    title: 'Suscripciones | Card Control',
    loadComponent: () => import('./features/suscripciones/pages/suscripciones-page').then(m => m.SuscripcionesPage),
  },

  { path: '**', redirectTo: '' },
];

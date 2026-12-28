import { InjectionToken } from '@angular/core';
import { db, TarjetasDatabase } from './database';

export const TARJETAS_DATABASE = new InjectionToken<TarjetasDatabase>('TARJETAS_DATABASE', {
  providedIn: 'root',
  factory: (): TarjetasDatabase => db,
});

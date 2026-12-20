import { Pipe, PipeTransform } from '@angular/core';

/** Formats a YYYY-MM-DD calendar date without timezone conversion. */
@Pipe({ name: 'fechaPresentacion', standalone: true, pure: true })
export class FechaPresentacionPipe implements PipeTransform {
  transform(value: string | null | undefined, formato: 'corta' | 'larga' = 'corta'): string {
    if (!value) return 'Sin fecha';
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return value;
    const [, year, month, day] = match;
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    if (date.toISOString().slice(0, 10) !== value) return value;
    if (formato === 'corta') return `${day}-${month}-${year}`;
    const nombreMes = new Intl.DateTimeFormat('es-MX', { month: 'long', timeZone: 'UTC' }).format(date);
    return `${day} de ${nombreMes} de ${year}`;
  }
}

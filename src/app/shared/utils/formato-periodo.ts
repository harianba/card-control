export function formatoPeriodo(anio: number, mes: number): string {
  if (!Number.isInteger(anio) || !Number.isInteger(mes) || mes < 1 || mes > 12) {
    throw new Error('Periodo inválido.');
  }

  const fecha = new Date(Date.UTC(anio, mes - 1, 1));

  const nombreMes = new Intl.DateTimeFormat('es-MX', {
    month: 'long',
    timeZone: 'UTC',
  }).format(fecha);

  return `${nombreMes.charAt(0).toUpperCase()}${nombreMes.slice(1)} ${anio}`;
}

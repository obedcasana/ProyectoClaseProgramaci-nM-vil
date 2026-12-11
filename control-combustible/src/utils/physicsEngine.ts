export interface BarometricDiagnosis {
  pressureHpa: number;
  status: 'optimal' | 'low_pressure' | 'high_pressure';
  titleEs: string;
  explanationEs: string;
  titleEn: string;
  explanationEn: string;
}

/**
 * Presión atmosférica estándar a nivel del mar: ~1013.25 hPa.
 * - Baja presión (< 980 hPa, ej. ascenso a zonas altas o tormentas): menor densidad de oxígeno;
 *   la ECU ajusta la mezcla y el motor pierde eficiencia volumétrica.
 * - Alta presión (> 1022 hPa): aire más denso mejora la combustión en ralentí/baja carga,
 *   pero incrementa ligeramente la resistencia aerodinámica en carretera.
 */
export function analyzeAtmosphericPressure(pressureHpa: number): BarometricDiagnosis {
  if (pressureHpa < 980) {
    return {
      pressureHpa,
      status: 'low_pressure',
      titleEs: 'Baja Presión Atmosférica / Altitud Detectada',
      explanationEs: `Lectura de ${pressureHpa.toFixed(1)} hPa. La menor densidad de oxígeno reduce la eficiencia volumétrica del motor, lo que puede explicar un ligero aumento en el consumo por kilómetro.`,
      titleEn: 'Low Atmospheric Pressure / Altitude Detected',
      explanationEn: `Reading at ${pressureHpa.toFixed(1)} hPa. Lower oxygen density reduces engine volumetric efficiency, explaining a slight increase in fuel consumption per km.`,
    };
  }

  if (pressureHpa > 1022) {
    return {
      pressureHpa,
      status: 'high_pressure',
      titleEs: 'Alta Presión Atmosférica',
      explanationEs: `Lectura de ${pressureHpa.toFixed(1)} hPa. Aire más denso favorece la combustión, aunque genera mayor resistencia aerodinámica a velocidades de carretera.`,
      titleEn: 'High Atmospheric Pressure',
      explanationEn: `Reading at ${pressureHpa.toFixed(1)} hPa. Denser air supports combustion, though it slightly increases aerodynamic drag at highway speeds.`,
    };
  }

  return {
    pressureHpa,
    status: 'optimal',
    titleEs: 'Condición Barométrica Óptima',
    explanationEs: `Lectura de ${pressureHpa.toFixed(1)} hPa. Densidad del aire estándar; el rendimiento depende principalmente de tus hábitos de conducción y estado mecánico.`,
    titleEn: 'Optimal Barometric Condition',
    explanationEn: `Reading at ${pressureHpa.toFixed(1)} hPa. Standard air density; efficiency depends mainly on driving habits and mechanical condition.`,
  };
}
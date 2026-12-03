import { Sun, Cloud, CloudDrizzle, CloudRain, CloudLightning } from 'lucide-react';

export function getWeatherIconSpec(code) {
  if (code === 0 || code === 1) return { Icon: Sun, colorClass: 'text-amber-500' };
  if (code === 2 || code === 3) return { Icon: Cloud, colorClass: 'text-slate-500 dark:text-neutral-400' };
  if (code >= 51 && code <= 55) return { Icon: CloudDrizzle, colorClass: 'text-sky-500 dark:text-sky-400' };
  if (code >= 61 && code <= 65) return { Icon: CloudRain, colorClass: 'text-sky-500' };
  if (code >= 80 && code <= 82) return { Icon: CloudRain, colorClass: 'text-blue-600 dark:text-blue-400' };
  if (code >= 95) return { Icon: CloudLightning, colorClass: 'text-violet-500 dark:text-violet-400' };
  return { Icon: Cloud, colorClass: 'text-slate-500 dark:text-neutral-400' };
}

export function getWeatherCardTheme(code) {
  if (code === 0 || code === 1) return { border: 'border-amber-300 dark:border-amber-700/40', bg: 'from-amber-500/[0.03]' };
  if ((code >= 51 && code <= 65) || (code >= 80 && code <= 82)) return { border: 'border-sky-500/30', bg: 'from-sky-500/[0.03]' };
  if (code >= 95) return { border: 'border-violet-500/30', bg: 'from-violet-500/[0.03]' };
  return { border: 'border-slate-200 dark:border-neutral-800/80', bg: 'from-blue-700/[0.03]' };
}

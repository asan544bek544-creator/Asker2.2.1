import type { GoodId } from './config';

export function fmtNum(n: number): string {
  return n.toLocaleString('ru-RU');
}

export function fmtTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const GOOD_NAMES: Record<GoodId, string> = {
  wheat: 'Пшеница',
  steel: 'Сталь',
  oil: 'Нефть',
  electronics: 'Электроника',
};

export const GOOD_EMOJI: Record<GoodId, string> = {
  wheat: '🌾',
  steel: '🏭',
  oil: '🛢️',
  electronics: '💡',
};

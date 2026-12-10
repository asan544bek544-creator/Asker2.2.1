import {
  ARMY_BRANCHES,
  SLOT_UNIT_LIMIT,
  UNITS_PER_STRENGTH,
  TAX_INCOME,
  FARM_INCOME,
  FACTORY_INCOME,
  UPGRADE_PRICES,
  FACTORY_CASHBACK,
  FACTORY_CASHBACK_LEVEL,
  GOODS,
  GOODS_MAP,
  GOODS_CYCLE_SECONDS,
  GOODS_PER_CYCLE,
  CONVOY_BATCH,
  LEASE_COMPANIES,
  LEASE_MIN_SECONDS,
  LEASE_MAX_SECONDS,
  STARTING_COINS,
  type GoodId,
} from './config';import type { BranchId, PlayerState, SaveState } from './types';

// Countries with sea access (navy allowed). Based on geography.
const LANDLOCKED = new Set([
  'Afghanistan', 'Andorra', 'Armenia', 'Austria', 'Azerbaijan', 'Belarus', 'Bhutan',
  'Bolivia', 'Burkina Faso', 'Burundi', 'Central African Rep.', 'Chad', 'eSwatini',
  'Ethiopia', 'Hungary', 'Kazakhstan', 'Kosovo', 'Kyrgyzstan', 'Laos', 'Lesotho',
  'Liechtenstein', 'Luxembourg', 'Malawi', 'Mali', 'Moldova', 'Mongolia', 'Nepal',
  'Niger', 'Paraguay', 'Rwanda', 'San Marino', 'S. Sudan', 'Switzerland', 'Tajikistan',
  'Macedonia', 'Turkmenistan', 'Uganda', 'Uzbekistan', 'Vatican', 'Zambia', 'Zimbabwe',
  'W. Sahara', 'Palestine', 'N. Cyprus', 'Siachen Glacier', 'Falkland Is.',
]);

export function hasSea(atlasName: string): boolean {
  return !LANDLOCKED.has(atlasName);
}

export function createInitialPlayer(countryName: string): PlayerState {
  return {
    countryName,
    coins: STARTING_COINS,
    units: {},
    taxLevel: 0,
    farmLevel: 0,
    factoryLevel: 0,
    railway: false,
    goods: { wheat: 0, steel: 0, oil: 0, electronics: 0 },
    goodsTimer: 0, // отсчёт стартует при прокачке фермы/завода до 3 уровня
    lease: null,
    leaseCooldown: 90 + Math.floor(Math.random() * 120),
  };
}

export function slotUnits(state: PlayerState, slotId: string): number {
  return state.units[slotId] ?? 0;
}

export function slotStars(slotIndex: number): number {
  return slotIndex + 1;
}

export function branchStrength(state: PlayerState, branch: BranchId): number {
  const def = ARMY_BRANCHES.find((b) => b.id === branch);
  if (!def) return 0;
  if (branch === 'navy' && !hasSea(state.countryName)) return 0;
  let total = 0;
  def.slots.forEach((slot, i) => {
    const cnt = slotUnits(state, slot.id);
    total += Math.floor(cnt / UNITS_PER_STRENGTH);
    if (cnt >= SLOT_UNIT_LIMIT) total += 0; // slot fully filled gives +20 via floor(100/5)=20 already
  });
  return total;
}

export function totalStrength(state: PlayerState): number {
  return branchStrength(state, 'land') + branchStrength(state, 'air') + branchStrength(state, 'navy');
}

export function passiveIncomePerTick(state: PlayerState): { coins: number; seconds: number } {
  // +1/сек базовый доход, всегда; улучшения добавляются сверху
  const base = 1;
  const tax = TAX_INCOME[state.taxLevel];
  const farm = FARM_INCOME[state.farmLevel];
  const factory = FACTORY_INCOME[state.factoryLevel];
  return { coins: base + tax + farm + factory, seconds: 1 };
}

export function slotBuyPrice(slotIndex: number): number {
  return slotIndex + 1;
}

export interface BuyResult {
  bought: number;
  spent: number;
  cashback: number;
  error?: string;
}

export function buyUnits(state: PlayerState, slotId: string, amount: number | 'max'): BuyResult {
  const def = ARMY_BRANCHES.flatMap((b) => b.slots.map((s) => ({ ...s, branch: b.id }))).find((s) => s.id === slotId);
  if (!def) return { bought: 0, spent: 0, cashback: 0, error: 'Слот не найден' };
  if (def.branch === 'navy' && !hasSea(state.countryName)) {
    return { bought: 0, spent: 0, cashback: 0, error: 'У страны нет выхода к морю' };
  }
  const current = slotUnits(state, slotId);
  const free = SLOT_UNIT_LIMIT - current;
  if (free <= 0) return { bought: 0, spent: 0, cashback: 0, error: 'Слот заполнен' };
  let toBuy: number;
  if (amount === 'max') {
    toBuy = Math.min(free, Math.floor(state.coins / def.price));
  } else {
    toBuy = Math.min(amount, free, Math.floor(state.coins / def.price));
  }
  if (toBuy <= 0) return { bought: 0, spent: 0, cashback: 0, error: 'Недостаточно монет' };
  const spent = toBuy * def.price;
  const cashback = state.factoryLevel >= FACTORY_CASHBACK_LEVEL ? Math.floor(spent * FACTORY_CASHBACK) : 0;
  state.coins -= spent;
  state.coins += cashback;
  state.units[slotId] = current + toBuy;
  return { bought: toBuy, spent, cashback };
}

export function upgradePrice(kind: 'tax' | 'farm' | 'factory', level: number): number {
  const prices = UPGRADE_PRICES[kind];
  return prices[level + 1] ?? 0;
}

export function canUpgrade(kind: 'tax' | 'farm' | 'factory', level: number): boolean {
  return level < 3;
}

export function productionReady(state: PlayerState): boolean {
  return state.farmLevel >= 3 || state.factoryLevel >= 3;
}

export function eligibleGoods(state: PlayerState): GoodId[] {
  const out: GoodId[] = [];
  if (state.farmLevel >= 3) out.push('wheat');
  if (state.factoryLevel >= 3) out.push('steel', 'oil', 'electronics');
  return out;
}

// каждая партия — 50 единиц одного случайного товара из доступных
export function produceGoods(state: PlayerState): Partial<Record<GoodId, number>> {
  const pool = eligibleGoods(state);
  if (!pool.length) return {};
  const pick = pool[Math.floor(Math.random() * pool.length)];
  state.goods[pick] = (state.goods[pick] ?? 0) + GOODS_PER_CYCLE;
  return { [pick]: GOODS_PER_CYCLE };
}

export interface ConvoyResult {
  good: GoodId;
  qty: number;
  revenue: number;
}

export function sendConvoy(state: PlayerState, good: GoodId): ConvoyResult | null {
  if (!state.railway) return null;
  if (state.lease?.active) return null;
  const have = state.goods[good] ?? 0;
  const qty = Math.min(CONVOY_BATCH, have);
  if (qty <= 0) return null;
  const g = GOODS_MAP[good];
  const revenue = Math.round(qty * g.basePrice * 1.5); // 50% margin
  state.goods[good] = have - qty;
  state.coins += revenue;
  return { good, qty, revenue };
}

export function tickProduction(state: PlayerState, dt: number): Partial<Record<GoodId, number>> | null {
  if (!productionReady(state)) {
    // до прокачки таймер стоит на полном цикле; отсчёт пойдёт с момента прокачки до 3 уровня
    state.goodsTimer = GOODS_CYCLE_SECONDS;
    return null;
  }
  state.goodsTimer -= dt;
  if (state.goodsTimer <= 0) {
    state.goodsTimer = GOODS_CYCLE_SECONDS;
    const produced = produceGoods(state);
    return Object.keys(produced).length ? produced : null;
  }
  return null;
}

export function offerLease(state: PlayerState): { company: string; payout: number; seconds: number } | null {
  if (!state.railway || state.lease?.active || state.leaseCooldown > 0) return null;
  const company = LEASE_COMPANIES[Math.floor(Math.random() * LEASE_COMPANIES.length)];
  const seconds = LEASE_MIN_SECONDS + Math.floor(Math.random() * (LEASE_MAX_SECONDS - LEASE_MIN_SECONDS));
  const payout = 150 + Math.floor(Math.random() * 250);
  return { company, payout, seconds };
}

export function startLease(state: PlayerState, offer: { company: string; payout: number; seconds: number }) {
  state.lease = { active: true, company: offer.company, secondsLeft: offer.seconds, payout: offer.payout };
}

export function tickLease(state: PlayerState, dt: number): number | null {
  if (!state.lease?.active) return null;
  state.lease.secondsLeft -= dt;
  if (state.lease.secondsLeft <= 0) {
    const payout = state.lease.payout;
    state.coins += payout;
    state.lease = null;
    state.leaseCooldown = 120 + Math.floor(Math.random() * 180);
    return payout;
  }
  return null;
}

export function newGame(playerCountry: string): SaveState {
  return {
    version: 2,
    player: createInitialPlayer(playerCountry),
  };
}

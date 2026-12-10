export interface ArmySlotDef {
  id: string;
  name: string;
  price: number;
}

export interface ArmyBranchDef {
  id: 'land' | 'air' | 'navy';
  name: string;
  slots: ArmySlotDef[];
}

export const ARMY_BRANCHES: ArmyBranchDef[] = [
  {
    id: 'land',
    name: 'Сухопутная армия',
    slots: [
      { id: 'land1', name: 'Солдаты', price: 1 },
      { id: 'land2', name: 'Бронемашины', price: 5 },
      { id: 'land3', name: 'Танки', price: 10 },
      { id: 'land4', name: 'Ракеты', price: 15 },
      { id: 'land5', name: 'Комплексы ПВО', price: 20 },
    ],
  },
  {
    id: 'air',
    name: 'ВВС',
    slots: [
      { id: 'air1', name: 'Пилоты', price: 1 },
      { id: 'air2', name: 'Истребители', price: 5 },
      { id: 'air3', name: 'Штурмовики', price: 10 },
      { id: 'air4', name: 'Бомбардировщики', price: 15 },
      { id: 'air5', name: 'Ракетоносцы', price: 20 },
    ],
  },
  {
    id: 'navy',
    name: 'Флот',
    slots: [
      { id: 'navy1', name: 'Моряки', price: 1 },
      { id: 'navy2', name: 'Катера', price: 5 },
      { id: 'navy3', name: 'Эсминцы', price: 10 },
      { id: 'navy4', name: 'Крейсеры', price: 15 },
      { id: 'navy5', name: 'Авианосцы', price: 20 },
    ],
  },
];

export const SLOT_UNIT_LIMIT = 100;
export const UNITS_PER_STRENGTH = 5;
export const FACTORY_CASHBACK = 0.1;
export const RAILWAY_PRICE = 60;
export const STARTING_COINS = 200;

export type GoodId = 'wheat' | 'steel' | 'oil' | 'electronics';

export interface GoodDef {
  id: GoodId;
  name: string;
  emoji: string;
  basePrice: number;
}

export const GOODS: GoodDef[] = [
  { id: 'wheat', name: 'Пшеница', emoji: '🌾', basePrice: 3 },
  { id: 'steel', name: 'Сталь', emoji: '🏗️', basePrice: 5 },
  { id: 'oil', name: 'Нефть', emoji: '🛢️', basePrice: 6 },
  { id: 'electronics', name: 'Электроника', emoji: '📱', basePrice: 9 },
];

export const GOODS_MAP: Record<GoodId, GoodDef> = Object.fromEntries(
  GOODS.map((g) => [g.id, g]),
) as Record<GoodId, GoodDef>;

export const GOODS_CYCLE_SECONDS = 300; // 5 минут, отсчёт — с прокачки фермы/завода до 3 уровня
export const GOODS_PER_CYCLE = 50; // 50 единиц одного случайного товара
export const CONVOY_BATCH = 12;

// Доход в монетах в секунду; цены — стоимость перехода на уровень
export const TAX_INCOME = [0, 1, 2, 3];
export const FARM_INCOME = [0, 1, 2, 3];
export const FACTORY_INCOME = [0, 1, 2, 3];
export const UPGRADE_PRICES = { tax: [0, 30, 50, 70], farm: [0, 30, 50, 70], factory: [0, 50, 80, 150] };
export const FACTORY_CASHBACK_LEVEL = 3;

export const LEASE_COMPANIES = ['Магнит', 'РЖД', 'СберЛогистика', 'Wildberries', 'Ozon', 'Газпром', 'Яндекс Маркет'];
export const LEASE_MIN_SECONDS = 300;
export const LEASE_MAX_SECONDS = 600;

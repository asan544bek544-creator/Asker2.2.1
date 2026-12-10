import type { GoodId } from './config';

export type BranchId = 'land' | 'air' | 'navy';

export interface PlayerState {
  countryName: string;
  coins: number;
  units: Record<string, number>; // slotId -> count 0..100
  taxLevel: number; // 0..3
  farmLevel: number; // 0..3
  factoryLevel: number; // 0..3
  railway: boolean;
  goods: Record<GoodId, number>;
  goodsTimer: number; // seconds remaining until next production cycle
  lease: {
    active: boolean;
    company: string;
    secondsLeft: number;
    payout: number;
  } | null;
  leaseCooldown: number; // seconds until next lease offer
}

export interface SaveState {
  player: PlayerState;
  version: number;
}

export type SlotBuyResult = {
  ok: boolean;
  spent: number;
  bought: number;
  reason?: string;
};

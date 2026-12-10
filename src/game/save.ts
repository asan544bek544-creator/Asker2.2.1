import { getSupabase } from './supabaseClient';
import type { SaveState } from './types';

export async function loadGame(): Promise<SaveState | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data: userData } = await sb.auth.getUser();
  if (!userData.user) return null;
  const { data, error } = await sb.from('game_saves').select('state').eq('user_id', userData.user.id).maybeSingle();
  if (error) {
    console.error('loadGame error', error.message);
    return null;
  }
  if (!data) return null;
  try {
    return data.state as SaveState;
  } catch {
    return null;
  }
}

async function doSave(state: SaveState): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { data: userData } = await sb.auth.getUser();
  const user = userData.user;
  if (!user) return false;
  const { error } = await sb
    .from('game_saves')
    .upsert({ user_id: user.id, state, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (error) {
    console.error('saveGame error', error.message);
    return false;
  }
  // refresh leaderboard coins
  await sb.from('profiles').update({ coins: Math.floor(state.player.coins), country: state.player.countryName }).eq('id', user.id);
  return true;
}

// serialize saves so overlapping writes never race
let saveQueue: Promise<boolean> = Promise.resolve(true);

export function saveGame(state: SaveState): Promise<boolean> {
  const task = saveQueue.then(() => doSave(state));
  saveQueue = task.catch(() => false);
  return task;
}

// best-effort save when the tab is closed: keepalive fetch survives unload
export async function saveGameOnExit(state: SaveState): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  const { data } = await sb.auth.getSession();
  const session = data.session;
  if (!session?.user) return;
  const url = import.meta.env.VITE_SUPABASE_URL as string;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  try {
    await fetch(`${url}/rest/v1/game_saves`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
        apikey: key,
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        user_id: session.user.id,
        state,
        updated_at: new Date().toISOString(),
      }),
      keepalive: true,
    });
  } catch {
    // nothing else can be done during unload
  }
}

export interface LeaderRow {
  nickname: string;
  coins: number;
  country: string | null;
}

export async function fetchLeaderboard(): Promise<LeaderRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('profiles')
    .select('nickname, coins, country')
    .order('coins', { ascending: false })
    .limit(10);
  if (error) {
    console.error('leaderboard error', error.message);
    return [];
  }
  return (data ?? []) as LeaderRow[];
}

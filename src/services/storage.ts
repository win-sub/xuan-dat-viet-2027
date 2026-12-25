import { INITIAL_QUESTS, ITEM_CATALOG } from '../data/worldData';
import type { BuildingId, PlayerSaveData, SavedCard } from '../types/game';
import { isSupabaseConfigured, supabase } from './supabaseClient';

const STORAGE_KEY = 'xuan_dat_viet_2027_save_v1';

export function createDefaultSave(): PlayerSaveData {
  return {
    displayName: 'Du khách Xuân',
    coins: 50,
    visitedBuildings: [],
    inventory: [],
    savedCards: [],
    favoriteDishes: [],
    tetMenu: [],
    bouquets: [],
    quests: INITIAL_QUESTS.map((q) => ({ ...q })),
    settings: {
      audioEnabled: true,
      volume: 0.45,
      quality: 'high',
      reduceMotion: false
    }
  };
}

export function loadLocalSave(): PlayerSaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    const def = createDefaultSave();
    return {
      ...def,
      ...parsed,
      settings: { ...def.settings, ...(parsed.settings || {}) },
      quests:
        Array.isArray(parsed.quests) && parsed.quests.length > 0
          ? parsed.quests
          : def.quests
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistLocalSave(save: PlayerSaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Bỏ qua nếu bộ nhớ trình duyệt đầy
  }
}

export function grantLocalReward(
  save: PlayerSaveData,
  opts: { coins?: number; itemId?: string; questId?: string; visited?: BuildingId }
): PlayerSaveData {
  const next: PlayerSaveData = {
    ...save,
    visitedBuildings: [...save.visitedBuildings],
    inventory: save.inventory.map((i) => ({ ...i })),
    quests: save.quests.map((q) => ({ ...q }))
  };

  if (opts.visited && !next.visitedBuildings.includes(opts.visited)) {
    next.visitedBuildings.push(opts.visited);
  }
  if (opts.coins) {
    next.coins += opts.coins;
  }
  if (opts.itemId && ITEM_CATALOG[opts.itemId]) {
    const existing = next.inventory.find((i) => i.id === opts.itemId);
    if (existing) {
      existing.quantity += 1;
    } else {
      next.inventory.push({ ...ITEM_CATALOG[opts.itemId], quantity: 1 });
    }
  }
  if (opts.questId) {
    const q = next.quests.find((it) => it.id === opts.questId);
    if (q && !q.completed) {
      q.progress = Math.min(q.target, q.progress + 1);
      if (q.progress >= q.target) q.completed = true;
    }
  }

  persistLocalSave(next);
  return next;
}

/**
 * Nếu người dùng đã đăng nhập Supabase thì gọi RPC phía máy chủ để thưởng xu an toàn
 * (không cho client tự sửa balance trong database).
 */
export async function syncRewardWithServerIfSignedIn(
  activity: 'banh_chung_complete' | 'ong_do_calligraphy' | 'li_xi_open' | 'chua_incense' | 'cho_hoa_bouquet' | 'quan_an_menu',
  rewardKey: string
): Promise<{ synced: boolean; coins?: number; delta?: number }> {
  if (!isSupabaseConfigured || !supabase) return { synced: false };
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return { synced: false };

  const { data, error } = await supabase.rpc('claim_activity_reward', {
    p_activity: activity,
    p_reward_key: rewardKey
  });
  if (error || !data) return { synced: false };
  return { synced: true, coins: data.coins, delta: data.delta };
}

export function encodeShareLixi(card: Pick<SavedCard, 'recipient' | 'message' | 'meta'>): string {
  const payload = JSON.stringify({
    r: card.recipient.slice(0, 40),
    m: card.message.slice(0, 140),
    c: card.meta.amount || '88',
    s: card.meta.style || 'do_mai'
  });
  const encoded = btoa(unescape(encodeURIComponent(payload)));
  return `${window.location.origin}${window.location.pathname}?lixi=${encodeURIComponent(encoded)}`;
}

export function decodeShareLixi(): { recipient: string; message: string; amount: string; style: string } | null {
  try {
    const param = new URLSearchParams(window.location.search).get('lixi');
    if (!param) return null;
    const raw = decodeURIComponent(escape(atob(decodeURIComponent(param))));
    const parsed = JSON.parse(raw) as { r?: string; m?: string; c?: string; s?: string };
    return {
      recipient: parsed.r || 'Bạn thân mến',
      message: parsed.m || 'Chúc bạn một năm Đinh Mùi 2027 bình an, rực rỡ!',
      amount: parsed.c || '88',
      style: parsed.s || 'do_mai'
    };
  } catch {
    return null;
  }
}
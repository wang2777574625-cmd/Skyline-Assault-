const GAME_NAME = "雷霆空战";
const VERSION = "2.1.0-edgeone";
const LEADERBOARD_KEY = "pb_leaderboard_v1";
const TOTAL_KEY = "pb_total_entries_v1";
const SCORE_KEY_PREFIX = "pb_score_";
const MAX_LEADERBOARD_CACHE = 50;
const memoryState = globalThis.__planeBattleMemory ?? {
  leaderboard: [],
  scores: new Map(),
  totalEntries: 0,
};

globalThis.__planeBattleMemory = memoryState;

const DESKTOP_CONTROLS = [
  "WASD 或方向键移动战机",
  "空格释放全屏清弹技能",
  "点击暂停按钮可以随时暂停战斗",
];

const MOBILE_CONTROLS = [
  "按住战场任意位置拖动战机",
  "右下角技能按钮满能量后可释放",
  "手机浏览器打开即可直接开玩",
];

const TIPS = [
  "战机默认自动射击，重点是走位闪避。",
  "连续击落敌机会增加连击和得分倍率。",
  "重装机和首领掉落能量更快，优先处理。",
];

export default function onRequest(context) {
  return handleApiRequest(context);
}

async function handleApiRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  if (!url.pathname.startsWith("/api/")) {
    return json({ ok: false, message: "接口不存在。" }, 404);
  }

  if (request.method === "OPTIONS") {
    return withCors(new Response(null, { status: 204 }));
  }

  try {
    if (url.pathname === "/api/health") {
      return handleHealth(context);
    }

    if (url.pathname === "/api/config") {
      return handleConfig(context);
    }

    if (url.pathname === "/api/sessions") {
      return handleSessions(request);
    }

    if (url.pathname === "/api/scores") {
      return handleScores(request, context);
    }

    return json({ ok: false, message: "接口不存在。" }, 404);
  } catch (error) {
    console.error(error);
    return json({ ok: false, message: "服务器处理请求时发生错误。" }, 500);
  }
}

function handleHealth(context) {
  return json({
    ok: true,
    service: GAME_NAME,
    version: VERSION,
    timestamp: new Date().toISOString(),
    storage: getStorageMode(context),
  });
}

async function handleConfig(context) {
  const leaderboard = await getLeaderboard(context, 10);
  const storageMode = getStorageMode(context);

  return json({
    ok: true,
    gameName: GAME_NAME,
    version: VERSION,
    serverTime: new Date().toISOString(),
    desktopControls: DESKTOP_CONTROLS,
    mobileControls: MOBILE_CONTROLS,
    tips: TIPS,
    leaderboard,
    storageReady: true,
    storageMode,
  });
}

async function handleSessions(request) {
  if (request.method !== "POST") {
    return json({ ok: false, message: "只允许 POST 请求。" }, 405);
  }

  const form = await readForm(request);
  const playerName = sanitizePlayerName(form.get("playerName") || "王牌飞行员");
  const sessionId = crypto.randomUUID().replace(/-/g, "");
  const createdAt = new Date().toISOString();

  return json({
    ok: true,
    sessionId,
    playerName,
    createdAt,
  });
}

async function handleScores(request, context) {
  if (request.method === "GET") {
    const leaderboard = await getLeaderboard(context, 10);
    const totalEntries = await getTotalEntries(context);
    return json({
      ok: true,
      totalEntries,
      leaderboard,
    });
  }

  if (request.method !== "POST") {
    return json({ ok: false, message: "只允许 GET 或 POST 请求。" }, 405);
  }

  const form = await readForm(request);
  const sessionId = String(form.get("sessionId") || "").trim();
  if (!sessionId) {
    return json({ ok: false, message: "缺少本局会话 ID。" }, 400);
  }

  const entry = {
    sessionId,
    playerName: sanitizePlayerName(form.get("playerName") || "王牌飞行员"),
    score: clampInt(form.get("score"), 0, 999999),
    survivalSeconds: round1(clampFloat(form.get("survivalSeconds"), 0, 7200)),
    enemiesDefeated: clampInt(form.get("enemiesDefeated"), 0, 9999),
    createdAt: new Date().toISOString(),
  };

  const persisted = await saveScore(context, entry);
  const leaderboard = await getLeaderboard(context, 10);
  const totalEntries = await getTotalEntries(context);
  const rank = resolveRank(leaderboard, entry, totalEntries, persisted.replaced);

  return json({
    ok: true,
    rank,
    totalEntries,
    entry: {
      rank,
      playerName: entry.playerName,
      score: entry.score,
      survivalSeconds: entry.survivalSeconds,
      enemiesDefeated: entry.enemiesDefeated,
      createdAt: entry.createdAt,
    },
    leaderboard,
  });
}

async function saveScore(context, entry) {
  const kv = getKvNamespace(context);
  if (!kv) {
    return saveScoreToMemory(entry);
  }

  const scoreKey = `${SCORE_KEY_PREFIX}${entry.sessionId}`;
  const existing = await kv.get(scoreKey, { type: "json" });
  await kv.put(scoreKey, JSON.stringify(entry));

  let leaderboard = normalizeEntries(await kv.get(LEADERBOARD_KEY, { type: "json" }));
  leaderboard = upsertLeaderboardEntry(leaderboard, entry).slice(0, MAX_LEADERBOARD_CACHE);
  await kv.put(LEADERBOARD_KEY, JSON.stringify(leaderboard));

  let totalEntries = Number(await kv.get(TOTAL_KEY));
  if (!Number.isFinite(totalEntries) || totalEntries < 0) {
    totalEntries = leaderboard.length;
  }
  if (!existing) {
    totalEntries += 1;
    await kv.put(TOTAL_KEY, String(totalEntries));
  }

  return { replaced: Boolean(existing) };
}

function saveScoreToMemory(entry) {
  const existing = memoryState.scores.get(entry.sessionId);
  memoryState.scores.set(entry.sessionId, entry);
  memoryState.leaderboard = upsertLeaderboardEntry(memoryState.leaderboard, entry).slice(0, MAX_LEADERBOARD_CACHE);
  if (!existing) {
    memoryState.totalEntries += 1;
  }
  return { replaced: Boolean(existing) };
}

async function getLeaderboard(context, limit) {
  const kv = getKvNamespace(context);
  if (!kv) {
    return formatLeaderboard(memoryState.leaderboard.slice(0, limit));
  }

  let leaderboard = normalizeEntries(await kv.get(LEADERBOARD_KEY, { type: "json" }));
  if (!leaderboard.length) {
    leaderboard = await rebuildLeaderboardFromKv(kv);
    if (leaderboard.length) {
      await kv.put(LEADERBOARD_KEY, JSON.stringify(leaderboard.slice(0, MAX_LEADERBOARD_CACHE)));
      await kv.put(TOTAL_KEY, String(leaderboard.length));
    }
  }

  return formatLeaderboard(leaderboard.slice(0, limit));
}

async function getTotalEntries(context) {
  const kv = getKvNamespace(context);
  if (!kv) {
    return memoryState.totalEntries;
  }

  const total = Number(await kv.get(TOTAL_KEY));
  if (Number.isFinite(total) && total >= 0) {
    return total;
  }

  const rebuilt = await rebuildLeaderboardFromKv(kv);
  await kv.put(TOTAL_KEY, String(rebuilt.length));
  return rebuilt.length;
}

async function rebuildLeaderboardFromKv(kv) {
  const entries = [];
  let cursor;

  do {
    const result = await kv.list({ prefix: SCORE_KEY_PREFIX, limit: 256, cursor });
    const keys = Array.isArray(result?.keys) ? result.keys : [];

    for (const keyInfo of keys) {
      const value = await kv.get(keyInfo.key, { type: "json" });
      if (value && typeof value === "object") {
        entries.push(normalizeEntry(value));
      }
    }

    cursor = result?.complete ? null : result?.cursor;
  } while (cursor);

  return sortEntries(entries);
}

function getKvNamespace(context) {
  return globalThis.plane_battle_kv || context?.env?.plane_battle_kv || null;
}

function getStorageMode(context) {
  return getKvNamespace(context) ? "kv" : "memory";
}

function sanitizePlayerName(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 20) || "王牌飞行员";
}

function normalizeEntry(entry) {
  return {
    sessionId: String(entry.sessionId || ""),
    playerName: sanitizePlayerName(entry.playerName),
    score: clampInt(entry.score, 0, 999999),
    survivalSeconds: round1(clampFloat(entry.survivalSeconds, 0, 7200)),
    enemiesDefeated: clampInt(entry.enemiesDefeated, 0, 9999),
    createdAt: String(entry.createdAt || new Date().toISOString()),
  };
}

function normalizeEntries(entries) {
  return Array.isArray(entries) ? sortEntries(entries.map(normalizeEntry)) : [];
}

function sortEntries(entries) {
  return [...entries].sort((left, right) => {
    if (right.score !== left.score) {
      return right.score - left.score;
    }
    if (right.survivalSeconds !== left.survivalSeconds) {
      return right.survivalSeconds - left.survivalSeconds;
    }
    if (right.enemiesDefeated !== left.enemiesDefeated) {
      return right.enemiesDefeated - left.enemiesDefeated;
    }
    return String(left.createdAt).localeCompare(String(right.createdAt));
  });
}

function upsertLeaderboardEntry(entries, entry) {
  const next = entries.filter((item) => item.sessionId !== entry.sessionId);
  next.push(normalizeEntry(entry));
  return sortEntries(next);
}

function formatLeaderboard(entries) {
  return entries.map((entry, index) => ({
    rank: index + 1,
    playerName: entry.playerName,
    score: entry.score,
    survivalSeconds: round1(entry.survivalSeconds),
    enemiesDefeated: entry.enemiesDefeated,
    createdAt: entry.createdAt,
  }));
}

function resolveRank(leaderboard, entry, totalEntries, replaced) {
  const exact = leaderboard.findIndex((item) => item.createdAt === entry.createdAt || item.playerName === entry.playerName && item.score === entry.score && item.enemiesDefeated === entry.enemiesDefeated && item.survivalSeconds === entry.survivalSeconds);
  if (exact >= 0) {
    return exact + 1;
  }
  if (replaced) {
    return Math.min(totalEntries, leaderboard.length || totalEntries || 1);
  }
  return Math.max(totalEntries, 1);
}

function clampInt(value, min, max) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) {
    return min;
  }
  return Math.max(min, Math.min(max, parsed));
}

function clampFloat(value, min, max) {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) {
    return min;
  }
  return Math.max(min, Math.min(max, parsed));
}

function round1(value) {
  return Math.round(Number(value) * 10) / 10;
}

async function readForm(request) {
  const raw = await request.text();
  return new URLSearchParams(raw);
}

function json(payload, status = 200) {
  return withCors(
    new Response(JSON.stringify(payload), {
      status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    })
  );
}

function withCors(response) {
  response.headers.set("access-control-allow-origin", "*");
  response.headers.set("access-control-allow-methods", "GET,POST,OPTIONS");
  response.headers.set("access-control-allow-headers", "Content-Type");
  return response;
}

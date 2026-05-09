const GAME_NAME = "雷霆空战";
const VERSION = "2.0.0-cloudflare";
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return withCors(new Response(null, { status: 204 }));
    }

    if (!url.pathname.startsWith("/api/")) {
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      return withCors(json({ ok: false, message: "静态资源未绑定。" }, 404));
    }

    try {
      if (url.pathname === "/api/health") {
        return handleHealth(env);
      }

      if (url.pathname === "/api/config") {
        return handleConfig(env);
      }

      if (url.pathname === "/api/sessions") {
        return handleSessions(request, env);
      }

      if (url.pathname === "/api/scores") {
        return handleScores(request, env);
      }

      return json({ ok: false, message: "接口不存在。" }, 404);
    } catch (error) {
      console.error(error);
      return json(
        {
          ok: false,
          message: "服务器处理请求时发生错误。",
        },
        500
      );
    }
  },
};

function handleHealth(env) {
  return json({
    ok: true,
    service: GAME_NAME,
    version: VERSION,
    timestamp: new Date().toISOString(),
    storage: hasDatabase(env) ? "d1" : "unbound",
  });
}

async function handleConfig(env) {
  const leaderboard = hasDatabase(env) ? await getLeaderboard(env, 10) : [];
  return json({
    ok: true,
    gameName: GAME_NAME,
    version: VERSION,
    serverTime: new Date().toISOString(),
    desktopControls: DESKTOP_CONTROLS,
    mobileControls: MOBILE_CONTROLS,
    tips: TIPS,
    leaderboard,
    storageReady: hasDatabase(env),
  });
}

async function handleSessions(request, env) {
  if (request.method !== "POST") {
    return json({ ok: false, message: "只允许 POST 请求。" }, 405);
  }

  if (!hasDatabase(env)) {
    return json({ ok: false, message: "数据库尚未绑定，当前只能本地游玩。" }, 503);
  }

  const form = await readForm(request);
  const playerName = sanitizePlayerName(form.get("playerName") || "王牌飞行员");
  const sessionId = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await env.DB.prepare(
    "INSERT INTO sessions (session_id, player_name, created_at, submitted_at) VALUES (?1, ?2, ?3, NULL)"
  )
    .bind(sessionId, playerName, createdAt)
    .run();

  return json({
    ok: true,
    sessionId,
    playerName,
    createdAt,
  });
}

async function handleScores(request, env) {
  if (!hasDatabase(env)) {
    if (request.method === "GET") {
      return json({ ok: true, totalEntries: 0, leaderboard: [] });
    }
    return json({ ok: false, message: "数据库尚未绑定，当前无法上传在线成绩。" }, 503);
  }

  if (request.method === "GET") {
    const leaderboard = await getLeaderboard(env, 20);
    const totalEntries = await getTotalEntries(env);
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
  const sessionId = (form.get("sessionId") || "").trim();
  if (!sessionId) {
    return json({ ok: false, message: "缺少本局会话 ID。" }, 400);
  }

  const playerName = sanitizePlayerName(form.get("playerName") || "王牌飞行员");
  const score = clampInt(form.get("score"), 0, 999999);
  const survivalSeconds = clampFloat(form.get("survivalSeconds"), 0, 7200);
  const enemiesDefeated = clampInt(form.get("enemiesDefeated"), 0, 9999);
  const createdAt = new Date().toISOString();

  try {
    await env.DB.prepare(
      "INSERT INTO scores (session_id, player_name, score, survival_seconds, enemies_defeated, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)"
    )
      .bind(sessionId, playerName, score, survivalSeconds, enemiesDefeated, createdAt)
      .run();
  } catch (error) {
    if (String(error.message || error).toLowerCase().includes("unique")) {
      return json({ ok: false, message: "这局成绩已经提交过了。" }, 409);
    }
    throw error;
  }

  await env.DB.prepare(
    "UPDATE sessions SET submitted_at = ?1 WHERE session_id = ?2 AND submitted_at IS NULL"
  )
    .bind(createdAt, sessionId)
    .run();

  const rank = await getRank(env, score, survivalSeconds, enemiesDefeated, createdAt);
  const totalEntries = await getTotalEntries(env);
  const leaderboard = await getLeaderboard(env, 10);

  return json({
    ok: true,
    rank,
    totalEntries,
    entry: {
      rank,
      playerName,
      score,
      survivalSeconds: round1(survivalSeconds),
      enemiesDefeated,
      createdAt,
    },
    leaderboard,
  });
}

async function getLeaderboard(env, limit) {
  const result = await env.DB.prepare(
    "SELECT player_name, score, survival_seconds, enemies_defeated, created_at FROM scores ORDER BY score DESC, survival_seconds DESC, enemies_defeated DESC, created_at ASC LIMIT ?1"
  )
    .bind(limit)
    .all();

  return (result.results || []).map((row, index) => ({
    rank: index + 1,
    playerName: row.player_name,
    score: row.score,
    survivalSeconds: round1(row.survival_seconds),
    enemiesDefeated: row.enemies_defeated,
    createdAt: row.created_at,
  }));
}

async function getTotalEntries(env) {
  const result = await env.DB.prepare("SELECT COUNT(*) AS total FROM scores").first();
  return Number(result?.total || 0);
}

async function getRank(env, score, survivalSeconds, enemiesDefeated, createdAt) {
  const result = await env.DB.prepare(
    `
      SELECT COUNT(*) AS ahead
      FROM scores
      WHERE score > ?1
         OR (score = ?1 AND survival_seconds > ?2)
         OR (score = ?1 AND survival_seconds = ?2 AND enemies_defeated > ?3)
         OR (score = ?1 AND survival_seconds = ?2 AND enemies_defeated = ?3 AND created_at < ?4)
    `
  )
    .bind(score, survivalSeconds, enemiesDefeated, createdAt)
    .first();

  return Number(result?.ahead || 0) + 1;
}

async function readForm(request) {
  const raw = await request.text();
  return new URLSearchParams(raw);
}

function sanitizePlayerName(rawName) {
  const compact = String(rawName || "").trim().replace(/\s+/g, " ");
  if (!compact) {
    return "王牌飞行员";
  }

  return Array.from(compact).slice(0, 14).join("");
}

function clampInt(value, min, max) {
  const parsed = Number.parseInt(value || "0", 10);
  if (!Number.isFinite(parsed)) {
    return min;
  }
  return Math.max(min, Math.min(max, parsed));
}

function clampFloat(value, min, max) {
  const parsed = Number.parseFloat(value || "0");
  if (!Number.isFinite(parsed)) {
    return min;
  }
  return Math.max(min, Math.min(max, parsed));
}

function round1(value) {
  return Number(Number(value || 0).toFixed(1));
}

function hasDatabase(env) {
  return Boolean(env && env.DB && typeof env.DB.prepare === "function");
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
  response.headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
  response.headers.set("access-control-allow-headers", "content-type");
  response.headers.set("x-content-type-options", "nosniff");
  return response;
}


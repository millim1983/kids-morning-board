// GET  /api/state?fam=CODE         -> {ok, fields:{필드:{at,v}}, now}
// POST /api/state {fam, ops:[[필드, 값, at], ...]}
//   칸마다 at(ms) 비교 : 서버 값보다 at 이 클 때만 쓴다(같거나 작으면 무시). 동시 입력에도 서로 덮어쓰지 않는다
const { kv, FAM_RE, APP_RE, famKey, parseHash } = require("./_kv");

const LUA = `
local n = 0
for i = 1, #ARGV, 3 do
  local f, at, val = ARGV[i], tonumber(ARGV[i+1]), ARGV[i+2]
  local cur = redis.call('HGET', KEYS[1], f)
  local cat = -1
  if cur then cat = tonumber(string.match(cur, '^(%d+)|')) or -1 end
  if at > cat then redis.call('HSET', KEYS[1], f, at .. '|' .. val); n = n + 1 end
end
return n`;

function readBody(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  return new Promise((res, rej) => {
    let s = "";
    req.on("data", (c) => (s += c));
    req.on("end", () => { try { res(JSON.parse(s || "{}")); } catch (e) { rej(e); } });
    req.on("error", rej);
  });
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const fam = String(req.query.fam || "");
      const app = String(req.query.app || "");
      if (!FAM_RE.test(fam) || (app && !APP_RE.test(app))) return res.status(400).json({ ok: false, error: "bad fam" });
      const fields = parseHash(await kv(["HGETALL", famKey(fam, app)]));
      return res.status(200).json({ ok: true, fields, now: Date.now() });
    }
    if (req.method === "POST") {
      const b = await readBody(req);
      const fam = String(b.fam || "");
      const app = String(b.app || "");
      if (!FAM_RE.test(fam) || (app && !APP_RE.test(app))) return res.status(400).json({ ok: false, error: "bad fam" });
      const ops = Array.isArray(b.ops) ? b.ops.slice(0, 2000) : [];
      const argv = [];
      for (const op of ops) {
        if (!Array.isArray(op) || typeof op[0] !== "string" || op[0].length > 120) continue;
        const at = Math.floor(Number(op[2]));
        if (!(at >= 0)) continue;
        const val = JSON.stringify(op[1] === undefined ? null : op[1]);
        if (val.length > 20000) continue;
        argv.push(op[0], String(at), val);
      }
      let n = 0;
      if (argv.length) {
        n = await kv(["EVAL", LUA, "1", famKey(fam, app), ...argv]);
        await kv(["SADD", "kmb:fams", fam]);
      }
      return res.status(200).json({ ok: true, written: n, now: Date.now() });
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ ok: false });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message || e) });
  }
};

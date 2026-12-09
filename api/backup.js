// 매일 1회(Vercel Cron) 가족별 기록 전체를 날짜 사본으로 보관. 90일 뒤 자동 삭제
// GET /api/backup               (Cron 이 부름, CRON_SECRET 확인)
// GET /api/backup?fam=CODE&list=1  -> 그 가족의 사본 날짜 목록
// GET /api/backup?fam=CODE&day=YYYYMMDD -> 그 날 사본
const { kv, FAM_RE, famKey, parseHash } = require("./_kv");

const KEEP_SEC = 90 * 24 * 3600;
const bakKey = (fam, day) => "kmb:bak:" + fam + ":" + day;

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const fam = String(req.query.fam || "");
    if (fam) {
      if (!FAM_RE.test(fam)) return res.status(400).json({ ok: false });
      if (req.query.day) {
        const day = String(req.query.day).replace(/\D/g, "").slice(0, 8);
        const raw = await kv(["GET", bakKey(fam, day)]);
        return res.status(200).json({ ok: true, day, fields: raw ? JSON.parse(raw) : null });
      }
      const days = [];
      let cur = "0";
      do {
        const r = await kv(["SCAN", cur, "MATCH", "kmb:bak:" + fam + ":*", "COUNT", "200"]);
        cur = String(r[0]);
        r[1].forEach((k) => days.push(k.split(":").pop()));
      } while (cur !== "0");
      return res.status(200).json({ ok: true, days: days.sort().reverse() });
    }
    const secret = process.env.CRON_SECRET;
    if (secret && req.headers.authorization !== "Bearer " + secret) return res.status(401).json({ ok: false });
    const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "");
    const fams = (await kv(["SMEMBERS", "kmb:fams"])) || [];
    let n = 0;
    for (const f of fams) {
      if (!FAM_RE.test(f)) continue;
      const fields = parseHash(await kv(["HGETALL", famKey(f)]));
      await kv(["SET", bakKey(f, day), JSON.stringify(fields), "EX", String(KEEP_SEC)]);
      const gugu = parseHash(await kv(["HGETALL", famKey(f, "gugu")]));
      if (Object.keys(gugu).length) await kv(["SET", "kmb:bakg:" + f + ":" + day, JSON.stringify(gugu), "EX", String(KEEP_SEC)]);
      n++;
    }
    return res.status(200).json({ ok: true, day, families: n });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message || e) });
  }
};

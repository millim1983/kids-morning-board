// Upstash Redis REST 호출 (Vercel 연동 환경변수)
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function kv(cmd) {
  if (!URL_ || !TOKEN) throw new Error("KV env missing");
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmd.map(String)),
  });
  const b = await r.json();
  if (b.error) throw new Error(b.error);
  return b.result;
}

// 가족 코드 : 영문 · 숫자 16-40자. 이 코드를 아는 기기만 그 집 기록을 읽고 쓴다
const FAM_RE = /^[A-Za-z0-9]{16,40}$/;
// app 이 없으면 아침 보드, "gugu" 면 구구단 기록
const APP_RE = /^[a-z]{2,12}$/;
const famKey = (fam, app) => "kmb:f:" + fam + (app ? ":" + app : "");

// HGETALL 결과(평면 배열)를 {필드: {at, v}} 로
function parseHash(arr) {
  const out = {};
  for (let i = 0; i + 1 < (arr || []).length; i += 2) {
    const raw = arr[i + 1];
    const p = raw.indexOf("|");
    if (p < 0) continue;
    try {
      out[arr[i]] = { at: Number(raw.slice(0, p)), v: JSON.parse(raw.slice(p + 1)) };
    } catch (e) {}
  }
  return out;
}

module.exports = { kv, FAM_RE, APP_RE, famKey, parseHash };

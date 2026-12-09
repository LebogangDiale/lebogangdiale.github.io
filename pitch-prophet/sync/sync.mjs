// Runs in GitHub Actions every few hours: pulls fixtures/results from football-data.org (free tier),
// writes them to Firestore, then awards points for any finished match not yet scored (3 exact score, 1 correct result).
import admin from "firebase-admin";
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore(), TOKEN = process.env.FOOTBALL_DATA_TOKEN, DAY = 864e5, now = Date.now();
const COMPS = { PL: "EPL", CL: "UCL" }; // add more free-tier codes here, e.g. PD (La Liga), SA (Serie A)
const iso = d => new Date(d).toISOString().slice(0, 10);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function syncMatches() {
  for (const [code, name] of Object.entries(COMPS)) {
    try {
      const r = await fetch(`https://api.football-data.org/v4/competitions/${code}/matches?dateFrom=${iso(now - 120 * DAY)}&dateTo=${iso(now + 21 * DAY)}`, { headers: { "X-Auth-Token": TOKEN } });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const { matches } = await r.json(), b = db.batch();
      for (const m of matches) {
        const fin = m.status === "FINISHED" && m.score?.fullTime?.home != null;
        const doc = { comp: name, home: m.homeTeam.shortName || m.homeTeam.name, away: m.awayTeam.shortName || m.awayTeam.name, date: Date.parse(m.utcDate), status: fin ? "FT" : "NS" };
        if (fin) { doc.hg = m.score.fullTime.home; doc.ag = m.score.fullTime.away; }
        b.set(db.collection("matches").doc("fd_" + m.id), doc, { merge: true });
      }
      await b.commit(); console.log(code, matches.length, "matches synced");
    } catch (e) { console.error(code, e.message); }
    await sleep(7000); // free tier: 10 requests per minute
  }
}

const sign = (h, a) => Math.sign(h - a);
async function awardPoints() {
  const fin = await db.collection("matches").where("status", "==", "FT").get();
  for (const d of fin.docs) {
    const m = d.data(); if (m.scored) continue;
    const ps = (await db.collection("predictions").where("matchId", "==", d.id).get()).docs;
    for (let i = 0; i < ps.length; i += 200) {
      const b = db.batch();
      for (const p of ps.slice(i, i + 200)) {
        const q = p.data(), pts = q.h === m.hg && q.a === m.ag ? 3 : sign(q.h, q.a) === sign(m.hg, m.ag) ? 1 : 0;
        b.update(p.ref, { points: pts });
        if (pts) b.update(db.collection("users").doc(q.uid), { points: admin.firestore.FieldValue.increment(pts) });
      }
      await b.commit();
    }
    await d.ref.update({ scored: true }); console.log("scored", d.id, ps.length, "predictions");
  }
}
await syncMatches();
await awardPoints().catch(e => console.error("scoring", e.message));

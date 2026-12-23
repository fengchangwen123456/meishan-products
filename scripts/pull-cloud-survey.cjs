// 把云端数据库里的线上问卷拉回本地，与本机 analysis/survey.json 合并成 analysis/survey-merged.json（不上传公开仓库）
// 用法：node scripts/pull-cloud-survey.cjs
// 需要本地私密文件 scripts/cloud-keys.local.json：{"url":"https://xxx.supabase.co","serviceRoleKey":"..."}
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const KEYS_FILE = path.join(ROOT, 'scripts', 'cloud-keys.local.json');
const LOCAL_FILE = path.join(ROOT, 'analysis', 'survey.json');
const MERGED_FILE = path.join(ROOT, 'analysis', 'survey-merged.json');

async function main() {
  if (!fs.existsSync(KEYS_FILE)) {
    throw new Error('缺少 scripts/cloud-keys.local.json（含 serviceRoleKey，仅本地保存，切勿上传）');
  }
  const cfg = JSON.parse(fs.readFileSync(KEYS_FILE, 'utf8'));
  const res = await fetch(`${cfg.url}/rest/v1/survey_responses?select=*&order=time.asc`, {
    headers: { apikey: cfg.serviceRoleKey, Authorization: `Bearer ${cfg.serviceRoleKey}` }
  });
  if (!res.ok) throw new Error(`拉取云端问卷失败：HTTP ${res.status} ${await res.text()}`);
  const rows = await res.json();
  const cloudVotes = rows.map(row => ({
    id: row.id,
    nickname: row.nickname,
    favorite: row.favorite,
    taste: row.taste,
    experience: row.experience,
    email: row.email || '',
    time: new Date(row.time).toISOString()
  }));

  let localVotes = [];
  if (fs.existsSync(LOCAL_FILE)) {
    localVotes = JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8'));
  }
  const byId = new Map();
  for (const v of [...localVotes, ...cloudVotes]) byId.set(v.id, v);
  const merged = [...byId.values()];
  fs.writeFileSync(MERGED_FILE, JSON.stringify(merged, null, 2), 'utf8');
  console.log(`本地 ${localVotes.length} 份 + 云端 ${cloudVotes.length} 份 → 合并去重后共 ${merged.length} 份`);
  console.log(`已写入：${MERGED_FILE}`);
  console.log('Python 分析合并数据命令：python analysis/analyze_survey.py --input analysis/survey-merged.json --html analysis/report.html');
}

main().catch(err => { console.error(err.message); process.exit(1); });

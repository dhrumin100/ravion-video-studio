// List free Mixkit stock videos for category slugs (public pages, no key; Mixkit free licence = commercial use OK).
// usage: node tools/mixkit.mjs clothing-store fashion shoes ...   -> id | name | licence | 720p url
const slugs = process.argv.slice(2);
for (const slug of slugs) {
  const res = await fetch(`https://mixkit.co/free-stock-video/${slug}/`, {headers: {'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}});
  if (!res.ok) {
    console.log(`# ${slug}: HTTP ${res.status}`);
    continue;
  }
  const html = await res.text();
  const seen = new Set();
  console.log(`# ${slug}`);
  for (const m of html.matchAll(/\{"@type":"VideoObject"[^]*?"contentUrl":"([^"]+)"/g)) {
    const blob = m[0];
    const name = /"name":"([^"]+)"/.exec(blob)?.[1];
    const lic = /"license":"[^"#]*#([^"]+)"/.exec(blob)?.[1];
    const url = m[1];
    const id = /videos\/(\d+)\//.exec(url)?.[1];
    if (!id || seen.has(id)) continue;
    seen.add(id);
    console.log(`${id} | ${name} | ${lic} | ${url}`);
  }
}

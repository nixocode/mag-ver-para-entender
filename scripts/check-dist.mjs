// Release checks on the built site (run after `npm run build`): no unrendered $…$ maths in page text,
// no secrets or personal paths in any file we publish, no third-party font or script hosts.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2] || 'dist';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const problems = [];
const secret = /(sk-ant-[\w-]{10,}|sk-[A-Za-z0-9]{32,}|ghp_[A-Za-z0-9]{30,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[baprs]-[\w-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;
const personal = /(\/home\/[a-z]+\/|\/Users\/[A-Za-z]+\/|C:\\Users\\|claude\.ai\/code\/session)/;
for (const f of walk(dir)) {
  if (!/\.(html|js|css|json|txt|xml|webmanifest|svg)$/.test(f)) continue;
  const s = readFileSync(f, 'utf8');
  const m = s.match(secret); if (m) problems.push(`${f}: looks like a secret (${m[0].slice(0, 12)}…)`);
  const q = s.match(personal); if (q) problems.push(`${f}: personal path or session link (${q[0]})`);
  if (f.endsWith('.html')) {
    if (/fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr|unpkg\.com/.test(s)) problems.push(`${f}: loads from a third-party host`);
    const text = s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<annotation[\s\S]*?<\/annotation>/g, '').replace(/props="[^"]*"/g, '').replace(/<[^>]+>/g, ' ');
    const leak = text.match(/\$[^$\s][^$]{0,40}\$/);
    if (leak) problems.push(`${f}: unrendered maths ${leak[0]}`);
    const hoja = s.indexOf('rel="stylesheet"'), fundido = s.indexOf('@view-transition');
    if (hoja > 0 && !(fundido > 0 && fundido < hoja)) problems.push(`${f}: the fade between pages must be turned on before the first style sheet`);
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`check-dist: ${dir} is clean`);

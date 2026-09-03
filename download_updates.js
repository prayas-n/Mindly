import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const screens = {
  home_dashboard_mountain: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTYzODM4ZGRmMWUwNGVhYjAzNDliMzA4MGYyEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  journey_updated: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTYzNTc4NDllNzkwNjM5NDg5NzE0MDJjMTFkEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  language_updated: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTU5ZTNjYjZiZjIwOTI1YzdiYmY4M2Q0MTJhEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  family_recall: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTkzZGVhODBhOWIwMjJkNDRjNTZkMGNlOWE2EgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  home_dashboard_oversized: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTkzZmZmNjBjNzIwNTIyYTA0YzQzMDk3M2E4EgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086'
};

const dir = path.join(__dirname, 'stitch_source');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

function download(name, url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        https.get(res.headers.location, (res2) => {
          let data = '';
          res2.on('data', chunk => data += chunk);
          res2.on('end', () => {
            fs.writeFileSync(path.join(dir, name + '.html'), data);
            console.log('Saved', name);
            resolve();
          });
        }).on('error', reject);
        return;
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        fs.writeFileSync(path.join(dir, name + '.html'), data);
        console.log('Saved', name);
        resolve();
      });
    }).on('error', reject);
  });
}

async function main() {
  for (const [name, url] of Object.entries(screens)) {
    await download(name, url);
  }
  console.log('Updated screens downloaded successfully');
}

main();

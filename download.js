const https = require('https');
const fs = require('fs');
const path = require('path');

const screens = {
  welcome: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhNGY0MWFhM2IwN2M0ZDk2NTQ4MjVjMWU1EgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  language: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhNGU4ODg5MjcwMjJkNGZhOTIyMGQ4YWVhEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  language_alt: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTU5ZTNjYjZiZjIwOTI1YzdiYmY4M2Q0MTJhEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  journey: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhNGU5MWVkM2YwNTRjYzMzYWViMTZiMGEyEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  memory_match: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhNGU3ODAzOTgwMzgzYTcxNGRhMWZjNTlmEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  word_puzzle: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhNGU0N2M3MmIwMWE2MGUwMThlMGVlNWUwEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  honeycomb: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhNGU1ZTEyYWMwMWE2MDJiMGY2MTk0MjcyEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  routine: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhNWRlZGIwZjMwOTM0ZjM4ZjY4MTc1MzI2EgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  profile: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhYjU0YjU3NDQwN2M0YzE1ZWNmMGFlYzMwEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  family_overview: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhYzA5ZmQ5MWIwMWI0ZTU1OTc5MDVlN2IzEgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086',
  family_routine: 'https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1YTVhOGRkOTY5ODQwMmE5YjMyNjdmMWExMWY5EgsSBxDX5vqGkgoYAZIBIwoKcHJvamVjdF9pZBIVQhM2Mjc0MTU2NTQ2NzQ0MTAwNjM3&filename=&opi=89354086'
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
  console.log('All screens downloaded successfully');
}

main();

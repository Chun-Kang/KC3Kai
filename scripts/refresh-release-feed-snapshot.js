/* Refresh the bundled public release list with the CI GitHub token. */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const json = execFileSync('gh', [
  'api',
  'repos/KC3Kai/KC3Kai/pulls?state=all&base=webstore&per_page=30',
], { encoding: 'utf8' });
const pulls = JSON.parse(json);
if (!Array.isArray(pulls) || !pulls.length) throw new Error('GitHub returned no release pull requests');

const snapshot = {
  generatedAt: new Date().toISOString(),
  pulls: pulls.map((pull) => ({
    number: pull.number,
    title: pull.title,
    html_url: pull.html_url,
    body: pull.body || '',
    merged_at: pull.merged_at,
    created_at: pull.created_at,
    labels: pull.labels.map((label) => ({ name: label.name })),
  })),
};
const output = path.resolve(__dirname, '../src/pages/update/release-feed-snapshot.json');
fs.writeFileSync(output, JSON.stringify(snapshot, null, 2) + '\n');
console.log(`Saved ${snapshot.pulls.length} release pull requests to ${output}`);

import fs from 'node:fs/promises';
import path from 'node:path';

const repository = process.env.GITHUB_REPOSITORY ?? 'btcson66-rgb/room-layout-fengshui-planner';
const server = (process.env.GITHUB_SERVER_URL ?? 'https://github.com').replace(/\/$/, '');
const apiBase = (process.env.GITHUB_API_URL ?? (server === 'https://github.com' ? 'https://api.github.com' : `${server}/api/v3`)).replace(/\/$/, '');
const expectedSha = process.env.GITHUB_SHA ?? '';
const runId = process.env.GITHUB_RUN_ID ?? '';
const token = process.env.GH_TOKEN ?? process.env.GITHUB_TOKEN ?? '';
const outputPath = path.resolve(process.env.ROOMFENG_COMMIT_READBACK_PATH ?? 'release-evidence/commit-readback.json');

if (!expectedSha || !runId || !token) throw new Error('GITHUB_SHA, GITHUB_RUN_ID, and GH_TOKEN are required for commit readback');

// 2026-12-10 run 48664909447 failed here on a one-off GitHub API 503 ("No server is
// currently available") after the site had already deployed. Retry transient
// server-side statuses and network errors; any other status still fails at once.
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);
const MAX_ATTEMPTS = 5;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function githubJson(endpoint, accept = 'application/vnd.github+json') {
  for (let attempt = 1; ; attempt += 1) {
    let response;
    try {
      response = await fetch(`${apiBase}${endpoint}`, {
        headers: {
          accept,
          authorization: `Bearer ${token}`,
          'x-github-api-version': '2022-11-28',
        },
      });
    } catch (error) {
      if (attempt >= MAX_ATTEMPTS) throw error;
      console.warn(`GitHub API ${endpoint} network error (${error.message}); retry ${attempt}/${MAX_ATTEMPTS - 1}`);
      await sleep(attempt * 5_000);
      continue;
    }
    const body = await response.text();
    if (response.ok) return JSON.parse(body);
    if (!RETRYABLE_STATUSES.has(response.status) || attempt >= MAX_ATTEMPTS) {
      throw new Error(`GitHub API ${endpoint} returned ${response.status}: ${body.slice(0, 240)}`);
    }
    console.warn(`GitHub API ${endpoint} returned ${response.status}; retry ${attempt}/${MAX_ATTEMPTS - 1}`);
    await sleep(attempt * 5_000);
  }
}

const [mainCommit, workflowRun, relatedPulls] = await Promise.all([
  githubJson(`/repos/${repository}/commits/main`),
  githubJson(`/repos/${repository}/actions/runs/${runId}`),
  githubJson(`/repos/${repository}/commits/${expectedSha}/pulls`, 'application/vnd.github+json'),
]);
const pull = relatedPulls.find((candidate) => candidate.base?.ref === 'main') ?? null;
const workflowStatePass = workflowRun.status === 'in_progress'
  || (workflowRun.status === 'completed' && workflowRun.conclusion === 'success');
const report = {
  generatedAt: new Date().toISOString(),
  repository,
  workflowRunId: runId,
  expectedSha,
  mainSha: mainCommit.sha ?? null,
  workflowHeadSha: workflowRun.head_sha ?? null,
  workflowStatus: workflowRun.status ?? null,
  workflowConclusion: workflowRun.conclusion ?? null,
  workflowStatePass,
  pullRequest: pull ? {
    number: pull.number,
    state: pull.state,
    mergedAt: pull.merged_at ?? null,
    baseRef: pull.base?.ref ?? null,
    headSha: pull.head?.sha ?? null,
  } : null,
  pass: mainCommit.sha === expectedSha
    && workflowRun.head_sha === expectedSha
    && workflowStatePass
    && Boolean(pull?.merged_at)
    && pull?.base?.ref === 'main'
    && Boolean(pull?.head?.sha),
};
await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
process.exitCode = report.pass ? 0 : 1;

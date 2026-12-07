import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const workflows = new Map(
  readdirSync(new URL('../.github/workflows/', import.meta.url))
    .filter((file) => file.endsWith('.yml'))
    .map((file) => [file, read('.github/workflows/' + file)])
);

const ci = workflows.get('ci.yml');
const release = workflows.get('release.yml');
const upstream = workflows.get('upstream-sync.yml');
const branches = workflows.get('branch-policy.yml');
const todoSync = workflows.get('todo-issues-sync.yml');
const browserDb = workflows.get('publish-browser-db.yml');

const RELEASE_WORKFLOW = 'release.yml';
const PINNED_SETUP_BUN = 'oven-sh/setup-bun@0c5077e51419868618aeaa5fe8019c62421857d6';
const PINNED_CACHE = 'actions/cache@0057852bfaa89a56745cba8c7296529d2fc39830';
const PINNED_TRIVY = 'aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25';

const SELF_HOSTED_LABELS = /runs-on: \[self-hosted, Linux, X64, default\]/;

function requireWorkflow(name) {
  assert.ok(workflows.has(name), `${name} must exist`);
  return workflows.get(name);
}

function noMutatingGitOperations(content, message = '') {
  assert.doesNotMatch(
    content,
    /^\s*(?:git\s+(?:push|tag|reset|commit|branch\s+-[dD])|gh\s+release\s+create)\b/m,
    message
  );
}

function noMutatingGitHubOperations(content, message = '') {
  assert.doesNotMatch(
    content,
    /\b(?:gh\s+(?:issue|pr|api|release)\s+(?:create|edit|delete|close|comment)\b|curl\s+-X\b)/i,
    message
  );
}

const WRITE_SCOPE = /\b(?:contents|packages|id-token|issues|pull-requests|actions|checks|deployments|discussions|statuses|security-events|pages|attestations):\s*write/;

test('release is the only workflow allowed to mutate GitHub state', () => {
  for (const [file, content] of workflows) {
    if (file === RELEASE_WORKFLOW) continue;
    assert.match(content, /permissions:\s*\n\s+contents: read/, `${file} must default to contents: read`);
    assert.doesNotMatch(content, WRITE_SCOPE, `${file} must not request any write permission`);
    noMutatingGitOperations(content, `${file} must not mutate refs or releases`);
    noMutatingGitHubOperations(content, `${file} must not mutate issues/PRs/API state`);
  }
});

test('release workflow is a real bun-based release pipeline', () => {
  assert.ok(release, 'release.yml must exist');
  assert.doesNotMatch(release, /\bcron:/);
  assert.match(release, /^\s*(?:workflow_dispatch|push):/m);
  assert.match(release, /(?:contents|packages):\s*write/);
  assert.match(release, /environment:/);
  assert.match(release, /bun install --frozen-lockfile/);
  assert.match(release, /bun run build:release/);
  assert.match(release, /bun run release:changelog:check/);
  assert.match(release, /bun run release:verify/);
  assert.match(release, /gh release create/);
  assert.match(release, /persist-credentials: false/);
});

test('TODO sync never pushes to a protected branch', () => {
  assert.match(todoSync, /permissions:\s*\n\s+contents: read/);
  assert.doesNotMatch(todoSync, WRITE_SCOPE);
  assert.doesNotMatch(todoSync, /git\s+(?:add|commit|push)\b/);
  assert.doesNotMatch(todoSync, /bun run todo:sync\b(?!:issue)/);
  assert.match(todoSync, /persist-credentials: false/);
  assert.match(todoSync, /TODO_SYNC_NO_WRITE: '1'/);
  assert.match(todoSync, /todo:sync:issue/);
  assert.match(todoSync, /--check/);
});

test('upstream audit is manual-only, read-only and gated', () => {
  assert.doesNotMatch(upstream, /^\s{2}(?:schedule|push|pull_request):/m);
  assert.match(upstream, /workflow_dispatch:/);
  assert.match(upstream, /persist-credentials: false/);
  assert.match(upstream, /bun install --frozen-lockfile/);
  assert.match(upstream, /bun run validate:upstream/);
  assert.match(upstream, /if: inputs\.acquire == true/);
  assert.doesNotMatch(upstream, /^\s*git\s+commit\b/m);
  noMutatingGitOperations(upstream);
});

test('branch policy has no destructive mutation', () => {
  assert.match(branches, /permissions:\s*\n\s+contents: read/);
  assert.match(branches, /node --test scripts\/branch-retention-policy\.test\.mjs/);
  noMutatingGitOperations(branches);
});

test('CI is self-hosted, bun-based, frozen-lockfile based and checks API', () => {
  assert.match(ci, SELF_HOSTED_LABELS);
  assert.match(ci, /pull_request:/);
  assert.match(ci, /push:\s*\n\s+branches:\s*(?:\[\s*dev\s*,\s*main\s*\]|\n\s+- dev\s*\n\s+- main)/);
  assert.ok(ci.includes(PINNED_SETUP_BUN));
  assert.match(ci, /bun-version: '1\.4\.5'/);
  assert.match(ci, /bun install --frozen-lockfile/);
  assert.match(ci, /node --test scripts\/workflow-safety\.test\.mjs/);
  assert.match(ci, /bun run check/);
  assert.match(ci, /working-directory: apps\/web/);
  assert.match(ci, /- name: Test web app\s*\n\s+working-directory: apps\/web\s*\n\s+run: bun run test/);
  assert.doesNotMatch(ci, /^\s*run: bun test\s*$/m);
  assert.match(ci, /Fastify API Engine/i);
  assert.match(ci, /\/v1\/health/);
  assert.match(ci, /\/metrics/);
  assert.match(ci, /\/v1\/traditions/);
  assert.match(ci, /\/v1\/search/);
  noMutatingGitOperations(ci);
});

test('Docker validation is self-hosted, frozen, cached and smoke-tests the container', () => {
  const docker = requireWorkflow('docker.yml');
  assert.match(docker, SELF_HOSTED_LABELS);
  assert.match(docker, /bun install --frozen-lockfile/);
  assert.match(docker, /docker compose config/);
  assert.match(docker, /docker buildx build/);
  assert.match(docker, /cache-from(?::|=|\s+)type=gha/);
  assert.match(docker, /cache-to(?::|=|\s+)type=gha,mode=max/);
  assert.match(docker, /docker logs/);
  assert.match(docker, /\/v1\/health/);
  assert.match(docker, /\/metrics/);
  assert.match(docker, /\/v1\/traditions/);
  assert.match(docker, /\/v1\/search/);
});

test('security scanning is self-hosted, frozen and pins every scanner', () => {
  const security = requireWorkflow('security.yml');
  assert.match(security, SELF_HOSTED_LABELS);
  assert.match(security, /bun install --frozen-lockfile/);
  assert.match(security, /bun audit --audit-level high/);
  assert.ok(security.includes(PINNED_TRIVY));
  assert.match(security, /scan-type: fs/);
  assert.match(security, /scanners: secret/);
  assert.match(security, /image-ref:/);
  assert.match(security, /severity: CRITICAL,HIGH/);
  assert.doesNotMatch(security, /(?:contents|packages|id-token):\s*write/);
});

test('workflows use approved runners only', () => {
  const approvedRunners = /runs-on: (?:ubuntu-latest|\[self-hosted, Linux, X64, default\])/;
  for (const [file, content] of workflows) {
    assert.match(content, approvedRunners, `${file} must run on hosted or approved self-hosted runner`);
    assert.doesNotMatch(content, /--no-frozen-lockfile/, `${file} must install frozen dependencies`);
    assert.doesNotMatch(content, /cache:\s*pnpm/, `${file} must not cache pnpm dependencies`);
    assert.doesNotMatch(content, /\bpnpm\b/i, `${file} must not use pnpm`);
    assert.doesNotMatch(content, /\bnpx\b|\bnpm (?:ci|install|run|test)\b/i, `${file} must not use npm installers`);
    if (/\binstall\b/i.test(content)) {
      assert.match(content, /bun install --frozen-lockfile/, `${file} must install with a frozen bun lockfile`);
    }
  }
});

test('workflow actions are pinned to immutable commit SHAs', () => {
  for (const [file, content] of workflows) {
    const lines = content.split('\n');
    const usesLines = lines.map(line => line.trim()).filter(line => /(?:^|^-)\s*uses:/.test(line));
    const rawUsesCount = lines.filter(line => line.includes('uses:')).length;
    assert.equal(usesLines.length, rawUsesCount, `${file} must check every uses: line`);
    assert.ok(usesLines.length > 0, `${file} must declare at least one pinned action`);
    for (const line of usesLines) {
      const normalized = line.replace(/^-\s+/, '');
      assert.match(normalized, /^uses:/, `${file} must pin ${line.trim()}`);
      assert.match(normalized, /@[0-9a-f]{40}(?:\s+#|$)/, `${file} must pin ${line.trim()}`);
    }
  }
});

test('manual materialization audits are self-hosted, pinned, locked and non-mutating', () => {
  for (const file of [
    'materialize-ancient-egypt-book-dead-budge.yml',
    'materialize-ancient-egypt-budge.yml',
    'materialize-ancient-egypt-renouf.yml',
    'materialize-zhuangzi.yml'
  ]) {
    const content = requireWorkflow(file);
    assert.ok(content.includes(PINNED_SETUP_BUN), `${file} must pin setup-bun`);
    assert.match(content, SELF_HOSTED_LABELS);
    assert.match(content, /bun-version: '1\.4\.5'/);
    assert.match(content, /bun install --frozen-lockfile/);
    noMutatingGitOperations(content);
  }
});

test('fast-track audit uses the canonical Budge script and dataset path', () => {
  const fasttrack = requireWorkflow('fasttrack-egypt.yml');
  assert.match(fasttrack, /bun run materialize:ancient-egypt-budge/);
  assert.match(fasttrack, /datasets\/ancient-egypt-book-dead-budge/);
  assert.doesNotMatch(fasttrack, /book-of-dead-budge/);
  noMutatingGitOperations(fasttrack);
});

test('web catalog verification never writes to a canonical branch', () => {
  const catalog = requireWorkflow('generate-web-catalog.yml');
  assert.match(catalog, /permissions:\s*\n\s+contents: read/);
  assert.match(catalog, /export-web-catalog\.mjs --check/);
  assert.doesNotMatch(catalog, /git (?:add|commit|push)\b/);
  assert.doesNotMatch(catalog, /contents: write/);
  noMutatingGitOperations(catalog);
});

test('browser database workflow only verifies and uploads a read-only candidate', () => {
  assert.ok(browserDb, 'publish-browser-db.yml must exist');
  assert.doesNotMatch(browserDb, /^\s{2}push:/m);
  assert.match(browserDb, /workflow_dispatch:/);
  assert.match(browserDb, /permissions:\s*\n\s+contents: read/);
  assert.match(browserDb, /if-no-files-found: error/);
  assert.doesNotMatch(browserDb, /contents: write/);
  assert.doesNotMatch(browserDb, /gh release/);
  noMutatingGitOperations(browserDb);
});

test('primary workflows cache the bun install store', () => {
  for (const file of ['ci.yml', 'docker.yml', 'security.yml']) {
    const content = requireWorkflow(file);
    assert.ok(content.includes(PINNED_CACHE), `${file} must pin actions/cache`);
    assert.match(content, /~\/\.bun\/install\/cache/, `${file} must cache the Bun install store`);
    assert.match(content, /hashFiles\([^)]*bun\.lock/, `${file} must key the cache on bun.lock`);
  }
});

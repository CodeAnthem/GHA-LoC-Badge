import { spawn } from 'node:child_process';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const GIT_NAME = 'github-actions[bot]';
const GIT_EMAIL = '41898282+github-actions[bot]@users.noreply.github.com';

export function checkedOutBranchFromEnv(env = {}) {
  const ref = String(env.GITHUB_REF || '').trim();
  if (!ref.startsWith('refs/heads/')) return null;
  return ref.slice('refs/heads/'.length);
}

export function badgeBranchBlocked(branch, env = {}) {
  const target = String(branch || '').trim();
  if (!target) return null;
  const current = checkedOutBranchFromEnv(env);
  if (current && target === current) {
    return 'badge_branch must not match the checked-out branch.';
  }
  const def = String(env.GITHUB_DEFAULT_BRANCH || '').trim();
  if (def && target === def) {
    return 'badge_branch must not match the repository default branch.';
  }
  return null;
}

export async function defaultBranchFromEvent(env = {}, options = {}) {
  const eventPath = String(env.GITHUB_EVENT_PATH || '').trim();
  if (!eventPath) return null;
  const readFile = options.readFile || ((p) => fsp.readFile(p, 'utf8'));
  try {
    const raw = await readFile(eventPath);
    const event = JSON.parse(raw);
    const branch = event?.repository?.default_branch;
    return typeof branch === 'string' && branch.trim() ? branch.trim() : null;
  } catch {
    return null;
  }
}

export async function defaultBranchFromRemoteSymref(env = {}, options = {}) {
  const remote = options.remote || repositoryUrl(env.GITHUB_REPOSITORY);
  const run = options.run || runCommand;
  const token = env.GH_TOKEN || env.GITHUB_TOKEN || '';
  const gitEnv = { ...env, GIT_TERMINAL_PROMPT: '0' };
  if (token) {
    gitEnv.GIT_CONFIG_COUNT = '1';
    gitEnv.GIT_CONFIG_KEY_0 = 'http.extraHeader';
    gitEnv.GIT_CONFIG_VALUE_0 = `Authorization: Bearer ${token}`;
  }
  try {
    const { stdout } = await run('git', ['ls-remote', '--symref', remote, 'HEAD'], {
      cwd: options.cwd || env.GITHUB_WORKSPACE || process.cwd(),
      env: gitEnv,
    });
    const line = stdout.split('\n').find((entry) => entry.startsWith('ref: refs/heads/'));
    if (!line) return null;
    const match = line.match(/^ref: refs\/heads\/(\S+)\s/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export async function defaultBranchFromGitHubApi(env = {}, options = {}) {
  const repo = env.GITHUB_REPOSITORY;
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo || '')) return null;
  const token = env.GH_TOKEN || env.GITHUB_TOKEN || '';
  if (!token) return null;
  const fetchFn = options.fetch;
  if (!fetchFn) return null;
  try {
    const response = await fetchFn(`https://api.github.com/repos/${repo}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'gha-loc-badge',
      },
    });
    if (!response.ok) return null;
    const data = await response.json();
    const branch = data?.default_branch;
    return typeof branch === 'string' && branch.trim() ? branch.trim() : null;
  } catch {
    return null;
  }
}

export async function resolveRepositoryDefaultBranch(env = {}, options = {}) {
  const fromEnv = String(env.GITHUB_DEFAULT_BRANCH || '').trim();
  if (fromEnv) return fromEnv;
  const eventBranch = await defaultBranchFromEvent(env, options);
  if (eventBranch) return eventBranch;
  const remoteBranch = await defaultBranchFromRemoteSymref(env, options);
  if (remoteBranch) return remoteBranch;
  const apiBranch = await defaultBranchFromGitHubApi(env, options);
  if (apiBranch) return apiBranch;
  return null;
}

export async function assertHttpsPublishingAllowed(branch, env, options = {}) {
  const remote = options.remote || repositoryUrl(env.GITHUB_REPOSITORY);
  if (!remote.startsWith('https://')) return;
  const token = env.GH_TOKEN || env.GITHUB_TOKEN || '';
  if (!token) return;

  const blocked = badgeBranchBlocked(branch, env);
  if (blocked) throw new Error(blocked);

  const ref = String(env.GITHUB_REF || '').trim();
  if (!ref.startsWith('refs/heads/')) {
    throw new Error('Publishing requires GITHUB_REF to be refs/heads/<branch>.');
  }

  const def = await resolveRepositoryDefaultBranch(env, options);
  if (!def) {
    throw new Error('Publishing cannot verify the repository default branch.');
  }
  if (String(branch).trim() === def) {
    throw new Error('badge_branch must not match the repository default branch.');
  }
}

export function validBranch(branch) {
  if (!branch || branch.startsWith('-') || branch.startsWith('/') || branch.endsWith('/')) return false;
  if (branch.includes('..') || branch.includes('@{') || branch.includes('\\') || /\s/.test(branch)) return false;
  return /^[A-Za-z0-9._/-]+$/.test(branch);
}

export function repositoryUrl(repository) {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository || '')) {
    throw new Error('GITHUB_REPOSITORY is missing or is not owner/name.');
  }
  return `https://github.com/${repository}.git`;
}

function redact(text, env = {}) {
  let out = String(text || '');
  for (const key of ['GH_TOKEN', 'GITHUB_TOKEN']) {
    const secret = env[key];
    if (secret) out = out.split(secret).join('***');
  }
  return out;
}

export function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', (err) => {
      err.message = redact(err.message, options.env);
      reject(err);
    });
    child.on('close', (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(redact(`${command} failed: ${stderr || stdout}`, options.env)));
    });
  });
}

export async function publishBadge(options) {
  const branch = String(options.branch || '').trim();
  const env = options.env || process.env;
  if (!validBranch(branch)) throw new Error('badge_branch must be a branch name.');
  const badgePath = path.resolve(options.badgePath);
  const fileName = path.basename(badgePath);
  if (!fileName || fileName === '.' || fileName === '..') throw new Error('badge file name is missing.');
  await fsp.access(badgePath);

  const run = options.run || runCommand;
  const remote = options.remote || repositoryUrl(env.GITHUB_REPOSITORY);
  const https = remote.startsWith('https://');
  if (https && remote.includes('@')) throw new Error('The publish URL must not contain credentials.');
  const token = env.GH_TOKEN || env.GITHUB_TOKEN || '';
  if (https && !token) throw new Error('Publishing needs GH_TOKEN in the step environment.');
  if (https && token) {
    await assertHttpsPublishingAllowed(branch, env, { remote, run, cwd: options.cwd || env.GITHUB_WORKSPACE });
  } else {
    const blocked = badgeBranchBlocked(branch, env);
    if (blocked) throw new Error(blocked);
  }

  const tmp = await fsp.mkdtemp(path.join(os.tmpdir(), 'loc-badge-'));
  const pushEnv = { ...env, GIT_TERMINAL_PROMPT: '0' };
  if (token) pushEnv.GH_TOKEN = token;
  try {
    await fsp.copyFile(badgePath, path.join(tmp, fileName));
    await run('git', ['init', '-b', branch], { cwd: tmp, env: pushEnv });
    await run('git', ['add', '--', fileName], { cwd: tmp, env: pushEnv });
    const listed = await run('git', ['ls-files'], { cwd: tmp, env: pushEnv });
    if (listed.stdout.trim() !== fileName) throw new Error('The badge commit must contain only the badge file.');
    await run('git', [
      '-c', `user.name=${GIT_NAME}`,
      '-c', `user.email=${GIT_EMAIL}`,
      'commit', '-m', 'Update lines-of-code badge',
    ], { cwd: tmp, env: pushEnv });
    if (https) await run('gh', ['auth', 'setup-git'], { cwd: tmp, env: pushEnv });
    await run('git', ['push', '--force', remote, `HEAD:refs/heads/${branch}`], { cwd: tmp, env: pushEnv });
  } finally {
    await fsp.rm(tmp, { recursive: true, force: true });
  }
}

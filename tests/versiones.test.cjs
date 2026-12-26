// Comprueba, en repositorios temporales, que un cambio en la app obligue a subir la versión.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const SCRIPTS = path.resolve(__dirname, '../.github/scripts').replace(/\\/g, '/');

function repo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'versiones-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=Prueba', '-c', 'user.email=prueba@example.com',
    '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...a],
  { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const paquete = (version, { deps = { expo: '57' }, dev = '1.0.0' } = {}) => ({
    'package.json': JSON.stringify({ version, dependencies: deps, devDependencies: { jest: dev } }),
    'package-lock.json': JSON.stringify({ version, packages: { '': { version }, 'node_modules/expo': { version: deps.expo },
      'node_modules/jest': { version: dev, dev: true } } }),
  });
  const commit = (archivos) => {
    for (const [f, texto] of Object.entries(archivos)) {
      fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
      fs.writeFileSync(path.join(dir, f), texto);
    }
    git('add', '--', ...Object.keys(archivos));
    git('commit', '-qm', 'cambio');
  };
  const marcar = () => git('update-ref', 'refs/remotes/origin/main', 'main');
  git('init', '-q', '-b', 'main');
  commit({ ...paquete('1.0.0'), 'src/a.js': 'a', 'docs/a.md': 'a' });
  git('tag', 'v1.0.0');
  marcar();
  const correr = (script, env) => {
    const r = spawnSync('bash', [`${SCRIPTS}/${script}`], { cwd: dir, encoding: 'utf8',
      env: { ...process.env, GITHUB_OUTPUT: 'salida.txt', GITHUB_STEP_SUMMARY: 'resumen.txt', ...env } });
    return { ok: r.status === 0, texto: `${r.stdout}${r.stderr}` };
  };
  return {
    commit, paquete, marcar,
    rama: (nombre, archivos, desde = 'main') => { git('switch', '-q', '-c', nombre, desde); commit(archivos); },
    revisarPR: (nombre) => correr('validar-ramas.sh', { HEAD_REF: nombre, BASE_REF: 'main', HEAD_SHA: git('rev-parse', nombre) }),
    unir: (nombre) => {
      git('switch', '-q', 'main');
      git('merge', '-q', '--no-ff', '-X', 'ours', '-m', `Merge pull request #1 from equipo/${nombre}`, nombre);
    },
    revisarMain: () => { marcar(); return correr('validar-destino.sh', { EVENTO: 'push', RAMA: 'main', SHA: git('rev-parse', 'main') }); },
  };
}

test('cambiar la app sin subir la versión no pasa', (t) => {
  const r = repo(t);
  for (const [nombre, archivos] of Object.entries({
    codigo: { 'src/a.js': 'b' }, recurso: { 'assets/icon.png': 'x' }, entrada: { 'App.js': 'x' },
    dependencia: r.paquete('1.0.0', { deps: { expo: '58' } }),
  })) {
    r.rama(`feature/${nombre}`, archivos);
    const res = r.revisarPR(`feature/${nombre}`);
    assert.equal(res.ok, false, nombre);
    assert.match(res.texto, /debe subirla/, nombre);
  }
});

test('lo que no cambia la app puede dejar la versión igual', (t) => {
  const r = repo(t);
  for (const [nombre, archivos] of Object.entries({
    documentos: { 'docs/a.md': 'b' }, pruebas: { 'src/__tests__/a.test.js': 'x', 'src/x/__tests__/b.test.js': 'x' },
    reglas: { 'firestore.rules': 'x' }, desarrollo: r.paquete('1.0.0', { dev: '2.0.0' }),
  })) {
    r.rama(`feature/${nombre}`, archivos);
    const res = r.revisarPR(`feature/${nombre}`);
    assert.equal(res.ok, true, `${nombre}: ${res.texto}`);
  }
});

test('subir la versión pasa, bajarla no, y documentos de una rama atrasada no exigen versión', (t) => {
  const r = repo(t);
  r.rama('feature/sube', { ...r.paquete('1.1.0'), 'src/a.js': 'b' });
  r.rama('feature/baja', { ...r.paquete('0.9.0'), 'src/a.js': 'c' }, 'main');
  r.rama('feature/docs', { 'docs/a.md': 'b' }, 'main');
  assert.equal(r.revisarPR('feature/sube').ok, true);
  assert.equal(r.revisarPR('feature/baja').ok, false);
  r.unir('feature/sube');
  assert.equal(r.revisarMain().ok, true);
  const docs = r.revisarPR('feature/docs');
  assert.equal(docs.ok, true, docs.texto);
  r.unir('feature/docs');
  assert.equal(r.revisarMain().ok, true);
});

test('dos cambios con el mismo número: el segundo no se publica en staging', (t) => {
  const r = repo(t);
  r.rama('feature/uno', { ...r.paquete('1.0.1'), 'src/uno.js': 'x' });
  r.rama('feature/dos', { ...r.paquete('1.0.1'), 'src/dos.js': 'x' }, 'main');
  r.unir('feature/uno');
  assert.equal(r.revisarMain().ok, true);
  r.unir('feature/dos');
  const res = r.revisarMain();
  assert.equal(res.ok, false);
  assert.match(res.texto, /main ya tenía la versión 1\.0\.1/);
  r.rama('feature/version', r.paquete('1.0.2'));
  assert.equal(r.revisarPR('feature/version').ok, true);
  r.unir('feature/version');
  assert.equal(r.revisarMain().ok, true);
});

test('unir un hotfix conserva la versión mayor de main', (t) => {
  const r = repo(t);
  r.commit({ ...r.paquete('1.1.0'), 'src/b.js': 'x' });
  r.marcar();
  r.rama('hotfix/arreglo', { ...r.paquete('1.0.1'), 'src/a.js': 'arreglado' }, 'v1.0.0');
  const pr = r.revisarPR('hotfix/arreglo');
  assert.equal(pr.ok, true, pr.texto);
  r.unir('hotfix/arreglo');
  const res = r.revisarMain();
  assert.equal(res.ok, true, res.texto);
});

const { readFileSync } = require('node:fs');
const { before, after, beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp } = require('firebase/firestore');
let env;
const projectId = 'demo-nutrimind';
before(async () => {
  assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Solo se ejecuta contra el emulador');
  env = await initializeTestEnvironment({ projectId, firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
});
after(async () => { if (env) await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });
const db = (uid) => uid ? env.authenticatedContext(uid).firestore() : env.unauthenticatedContext().firestore();
const control = (d) => doc(d, 'syncControls/A');
const registro = (d) => doc(d, 'users/A/checkins/id1');
const activo = { estado: 'activo', generacion: 'g1', operacion: null };
const checkin = () => ({ id: 'id1', fecha: '2026-11-07', diaBosque: '2026-11-07', schemaVersion: 1, instante: '2026-11-07T13:00:00.000Z', hora: '10:00', animo: 3, necesidades: [], cuidado: '', generacion: 'g1', actualizado: serverTimestamp() });

test('trato opcional: enum, omisión protegida, aislamiento y borrado', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  const ref = doc(a, 'users/A');
  const perfil = { nombre: 'A', recordatorios: [] };
  const documento = { perfil, retornos: 0, lecciones: [], perfilActualizado: '2026-11-20', revision: 1, generacion: 'g1', actualizado: serverTimestamp() };
  await assertSucceeds(setDoc(ref, documento));
  let revision = 1;
  for (const trato of ['femenino', 'masculino', 'neutro']) {
    await assertSucceeds(setDoc(ref, { ...documento, revision: ++revision, perfil: { ...perfil, trato } }));
  }
  for (const trato of ['otro', null, 2, {}, ['neutro']]) {
    await assertFails(setDoc(ref, { ...documento, revision: revision + 1, perfil: { ...perfil, trato } }));
  }
  await assertFails(setDoc(ref, { ...documento, revision: revision + 1 }));
  await assertFails(setDoc(doc(db('B'), 'users/A'), { ...documento, revision: revision + 1, perfil: { ...perfil, trato: 'masculino' } }));
  assert.equal((await getDoc(ref)).data().perfil.trato, 'neutro');
  await updateDoc(control(a), { estado: 'eliminando', operacion: 'borrar-trato' });
  await assertSucceeds(deleteDoc(ref));
});

test('propietaria permitida; B y anónimo no leen ni escriben A', async () => {
  const a = db('A');
  await assertSucceeds(setDoc(control(a), activo));
  await assertSucceeds(setDoc(registro(a), checkin()));
  for (const uid of ['B', null]) {
    await assertFails(getDoc(registro(db(uid))));
    await assertFails(setDoc(registro(db(uid)), checkin()));
    await assertFails(getDoc(control(db(uid))));
  }
  await assertFails(setDoc(doc(a, 'users/A/arboles/mes'), { especie: 'roble' }));
});
test('datos inmutables y validación de campos/tipos/largos', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  await assertFails(setDoc(registro(a), { ...checkin(), peso: 80 }));
  await assertFails(setDoc(registro(a), { ...checkin(), animo: 6 }));
  await assertFails(setDoc(registro(a), { ...checkin(), cuidado: 'a'.repeat(281) }));
  await assertFails(setDoc(registro(a), { ...checkin(), hora: { peso: 80 } }));
  await assertFails(setDoc(registro(a), { ...checkin(), necesidades: [{ calorias: 100 }] }));
  await setDoc(registro(a), checkin());
  await assertFails(updateDoc(registro(a), { animo: 4, actualizado: serverTimestamp() }));
  await assertFails(deleteDoc(registro(a)));
});
test('barrera remota impide resubidas y generación vieja tras reiniciar', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  await setDoc(registro(a), checkin());
  await updateDoc(control(a), { estado: 'eliminando', operacion: 'op1' });
  await assertFails(setDoc(doc(a, 'users/A/checkins/id2'), { ...checkin(), id: 'id2' }));
  await assertSucceeds(deleteDoc(registro(a)));
  await updateDoc(control(a), { estado: 'borrado' });
  await assertFails(setDoc(registro(a), checkin()));
  await assertFails(deleteDoc(control(a)));
  await assertFails(updateDoc(control(a), { estado: 'activo', operacion: null }));
  await assertSucceeds(setDoc(control(a), { ...activo, generacion: 'g2' }));
  await assertFails(setDoc(registro(a), checkin()));
  await assertSucceeds(setDoc(registro(a), { ...checkin(), generacion: 'g2' }));
});
test('perfil solo permite revisión consecutiva y generación vigente', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  const perfil = { perfil: { nombre: 'A', recordatorios: [] }, retornos: 0, lecciones: [], perfilActualizado: '2026-11-07', revision: 1, generacion: 'g1', actualizado: serverTimestamp() };
  const ref = doc(a, 'users/A');
  await assertSucceeds(setDoc(ref, perfil));
  await assertFails(setDoc(ref, perfil));
  await assertSucceeds(setDoc(ref, { ...perfil, revision: 2 }));
  await assertFails(setDoc(ref, { ...perfil, revision: 3, perfil: { ...perfil.perfil, peso: 60 } }));
  await assertFails(setDoc(ref, { ...perfil, revision: 3, perfil: {
    ...perfil.perfil, schemaVersion: 1, incorporacion: { diagnostico: { 'diag-1': ['poco'] } },
  } }));
  await assertFails(setDoc(ref, { ...perfil, revision: 3, perfil: { ...perfil.perfil, recordatorios: [{ id: 'tarde', h: 18, m: 0, activo: true, peso: 60 }] } }));
  await assertFails(setDoc(ref, { ...perfil, revision: 3, perfil: { ...perfil.perfil, objetivo: { peso: 60 } } }));
});
test('registros legados solo admiten añadir metadato generación', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  await env.withSecurityRulesDisabled(async (ctx) => {
    const { generacion, schemaVersion, diaBosque, instante, ...legacy } = checkin();
    await setDoc(registro(ctx.firestore()), legacy);
  });
  await assertFails(updateDoc(registro(a), { generacion: 'g1', cuidado: 'cambio' }));
  await assertSucceeds(updateDoc(registro(a), { generacion: 'g1' }));
  await assertFails(updateDoc(registro(a), { actualizado: serverTimestamp() }));
});
test('solo el servidor puede confirmar la hora del bosque', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  await assertFails(setDoc(registro(a), { ...checkin(), confirmadoEn: new Date('2040-01-01') }));
  await assertSucceeds(setDoc(registro(a), { ...checkin(), confirmadoEn: serverTimestamp() }));
  await assertFails(updateDoc(registro(a), { confirmadoEn: serverTimestamp() }));
});

test('calendario versionado y migración histórica estrecha sin editar cuerpo ni sellos', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  for (const cambio of [{ schemaVersion: 2 }, { schemaVersion: '1' }, { diaBosque: {} }, { diaBosque: '2026-13-45' },
    { diaBosque: '2026-02-29' }, { diaBosque: '2026-04-31' }, { instante: '2026-11-07T25:00:00.000Z' },
    { instante: '2026-02-30T12:00:00.000Z' }, { instante: 'ayer' }, { calorias: 8 }]) {
    await assertFails(setDoc(registro(a), { ...checkin(), ...cambio }));
  }
  await env.withSecurityRulesDisabled(async (ctx) => {
    const { schemaVersion, diaBosque, instante, ...legacy } = checkin();
    await setDoc(registro(ctx.firestore()), legacy);
  });
  await assertFails(updateDoc(registro(a), { schemaVersion: 1, diaBosque: '2026-11-08' }));
  await assertFails(updateDoc(registro(a), { schemaVersion: 1, diaBosque: '2026-11-07', animo: 5 }));
  await assertFails(updateDoc(registro(a), { schemaVersion: 1, diaBosque: '2026-11-07', instante: '2026-11-07T12:00:00.000Z' }));
  await assertSucceeds(updateDoc(registro(a), { schemaVersion: 1, diaBosque: '2026-11-07' }));
  await assertFails(updateDoc(registro(a), { diaBosque: '2026-11-08' }));
  await assertFails(updateDoc(registro(a), { actualizado: serverTimestamp() }));
});

test('histórico confirmado solo admite día derivado de su sello, no una fecha arbitraria', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  await env.withSecurityRulesDisabled(async (ctx) => {
    const { schemaVersion, diaBosque, instante, ...legacy } = checkin();
    await setDoc(registro(ctx.firestore()), { ...legacy, confirmadoEn: new Date('2026-11-07T02:00Z') });
  });
  await assertFails(updateDoc(registro(a), { schemaVersion: 1, diaBosque: '2040-01-01' }));
  await assertSucceeds(updateDoc(registro(a), { schemaVersion: 1, diaBosque: '2026-11-06' }));
});

test('identidad visual inmutable, aislada y borrable únicamente bajo barrera', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  const identidad = (d) => doc(d, 'users/A/bosque/identidad');
  const cuerpo = { id: 'bosque-local', schemaVersion: 1, generacion: 'g1' };
  await assertFails(setDoc(identidad(a), { ...cuerpo, peso: 50 }));
  await assertFails(setDoc(identidad(a), { ...cuerpo, id: { nombre: 'privado' } }));
  await assertSucceeds(setDoc(identidad(a), cuerpo));
  for (const uid of ['B', null]) {
    await assertFails(getDoc(identidad(db(uid))));
    await assertFails(setDoc(identidad(db(uid)), cuerpo));
  }
  await assertFails(updateDoc(identidad(a), { id: 'otro' }));
  await assertFails(deleteDoc(identidad(a)));
  await updateDoc(control(a), { estado: 'eliminando', operacion: 'borrar' });
  await assertSucceeds(deleteDoc(identidad(a)));
  await assertFails(setDoc(identidad(a), cuerpo));
});

test('check-in emocional admite solo emoción estable, intensidad 1–3 y una necesidad, aislado por cuenta', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  const { animo, necesidades, ...base } = checkin();
  const emocional = { ...base, schemaVersion: 2, emocion: 'ansiosa', intensidad: 3, necesidad: 'comer' };
  for (const cambios of [{ emocion: 'otra' }, { intensidad: 4 }, { intensidad: 0 }, { intensidad: 2.5 },
    { necesidad: ['comer'] }, { necesidad: 'otra' }, { animo: 3 }, { necesidades: [] }, { peso: 60 },
    { cuidado: 'x'.repeat(281) }, { instante: null }, { schemaVersion: 3 }]) {
    await assertFails(setDoc(registro(a), { ...emocional, ...cambios }));
  }
  const { instante, ...sinInstante } = emocional;
  await assertFails(setDoc(registro(a), sinInstante));
  await assertSucceeds(setDoc(registro(a), emocional));
  for (const uid of ['B', null]) {
    await assertFails(getDoc(registro(db(uid))));
    await assertFails(setDoc(registro(db(uid)), emocional));
  }
  await assertFails(updateDoc(registro(a), { emocion: 'contenta' }));
  await assertFails(updateDoc(registro(a), { intensidad: 1 }));
  await assertFails(updateDoc(registro(a), { diaBosque: '2026-11-08' }));
  await updateDoc(control(a), { estado: 'eliminando', operacion: 'borrar' });
  await assertFails(setDoc(doc(a, 'users/A/checkins/id2'), { ...emocional, id: 'id2' }));
});

test('necesidad propia: "Otro" con texto opcional, acotado y solo con esa opción', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  const { animo, necesidades, ...base } = checkin();
  const otro = { ...base, schemaVersion: 2, emocion: 'ansiosa', intensidad: 3, necesidad: 'otro' };
  for (const cambios of [{ necesidadTexto: '' }, { necesidadTexto: ' Silencio' }, { necesidadTexto: 'x'.repeat(281) },
    { necesidadTexto: 3 }, { necesidadTexto: null }, { necesidad: 'descansar', necesidadTexto: 'Silencio' }]) {
    await assertFails(setDoc(registro(a), { ...otro, ...cambios }));
  }
  await assertFails(setDoc(registro(a), { ...checkin(), necesidadTexto: 'Silencio' }));
  await assertSucceeds(setDoc(registro(a), otro));
  await assertSucceeds(setDoc(doc(a, 'users/A/checkins/id2'), { ...otro, id: 'id2', necesidadTexto: 'x'.repeat(280) }));
  await assertFails(getDoc(doc(db('B'), 'users/A/checkins/id2')));
  await assertFails(updateDoc(registro(a), { necesidadTexto: 'Silencio' }));
});

test('perfil: listas de momentos y estilos acotadas, y formato anterior admitido', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  const ref = doc(a, 'users/A');
  const perfil = { nombre: 'A', recordatorios: [], momento: 'tarde', estilo: 'autocuidado' };
  let revision = 0;
  const guardar = (cambios) => setDoc(ref, { perfil: { ...perfil, ...cambios }, retornos: 0, lecciones: [], perfilActualizado: '2026-12-25', revision: revision + 1, generacion: 'g1', actualizado: serverTimestamp() });
  for (const cambios of [{}, { momentos: ['manana', 'mediodia', 'tarde', 'noche'], estilos: ['motivacional', 'afirmaciones'], avisoRegreso: true }, { estilos: ['autocuidado'], avisoRegreso: false }]) {
    await assertSucceeds(guardar(cambios));
    revision += 1;
  }
  for (const cambios of [{ momentos: [] }, { momentos: ['madrugada'] }, { momentos: ['tarde', 'tarde'] }, { momentos: 'tarde' },
    { estilos: ['motivacional', 'autocuidado', 'afirmaciones'] }, { estilos: ['calma'] }, { estilos: [] }, { estilos: null },
    { avisoRegreso: 'si' }, { avisoRegreso: null }]) {
    await assertFails(guardar(cambios));
  }
});

test('perfil completo, tal como lo guarda la app: se crea y se actualiza dentro del límite de las reglas', async () => {
  const a = db('A');
  await setDoc(control(a), activo);
  const ref = doc(a, 'users/A');
  const anterior = {
    nombre: 'Prueba', objetivo: 'paz', momento: 'tarde', estilo: 'autocuidado', flor: 'roble', trato: 'femenino',
    recordatorios: ['manana', 'mediodia', 'tarde', 'noche'].map((id) => ({ id, h: 8, m: 30, activo: true })),
    consentimiento: '2026-12-25', creado: '2026-12-25',
  };
  const completo = { ...anterior, momentos: ['manana', 'mediodia', 'tarde', 'noche'], estilos: ['motivacional', 'autocuidado'], avisoRegreso: true };
  const documento = (perfil, revision) => ({
    perfil, revision, generacion: 'g1', ultimaOperacion: 'op-' + revision, retornos: 1, lecciones: ['hambre-emocional', 'pausa'],
    perfilActualizado: '2026-12-25T12:00:00.000Z', actualizado: serverTimestamp(),
  });
  await assertSucceeds(setDoc(ref, documento(anterior, 1)));
  await assertSucceeds(setDoc(ref, documento(completo, 2)));
  await assertSucceeds(setDoc(ref, documento({ ...completo, estilos: ['afirmaciones'] }, 3)));
  await assertFails(setDoc(ref, documento({ ...completo, peso: 60 }, 4)));
});

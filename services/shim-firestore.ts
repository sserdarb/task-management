// Drop-in replacement for the subset of `firebase/firestore` this app uses.
// Backed by the FlowTask backend generic collection API. Vite aliases
// `firebase/firestore` → this module. Realtime `onSnapshot` is emulated with
// polling (a few seconds' latency — fine for a task board).
import { apiFetch } from './apiClient';

const POLL_MS = 4000;

interface CollRef { __t: 'coll'; path: string; }
interface DocRef { __t: 'doc'; path: string; id: string; }
interface WhereC { __t: 'where'; field: string; op: string; value: any; }
interface OrderByC { __t: 'orderby'; field: string; dir: 'asc' | 'desc'; }
type Constraint = WhereC | OrderByC;
interface QueryRef { __t: 'query'; path: string; constraints: Constraint[]; }

export const getFirestore = (_app?: any) => ({ __t: 'db' });

export function collection(_db: any, path: string): CollRef { return { __t: 'coll', path }; }
export function doc(_db: any, path: string, id?: string): DocRef {
  // doc(db, 'col', 'id') — the only form this app uses.
  return { __t: 'doc', path, id: String(id) };
}
export function query(coll: CollRef, ...constraints: Constraint[]): QueryRef {
  return { __t: 'query', path: coll.path, constraints: constraints.filter(Boolean) };
}
export function where(field: string, op: string, value: any): WhereC {
  return { __t: 'where', field, op, value };
}
export function orderBy(field: string, dir: 'asc' | 'desc' = 'asc'): OrderByC {
  return { __t: 'orderby', field, dir };
}
export function serverTimestamp(): string { return new Date().toISOString(); }
export function enableIndexedDbPersistence(_db: any): Promise<void> { return Promise.resolve(); }

function applyConstraints(rows: any[], constraints: Constraint[]): any[] {
  let out = rows;
  for (const c of constraints || []) {
    if (c.__t === 'where') {
      out = out.filter(r => {
        const v = r[c.field];
        switch (c.op) {
          case '==': return v === c.value;
          case '!=': return v !== c.value;
          case '>': return v > c.value;
          case '>=': return v >= c.value;
          case '<': return v < c.value;
          case '<=': return v <= c.value;
          case 'in': return Array.isArray(c.value) && c.value.includes(v);
          case 'array-contains': return Array.isArray(v) && v.includes(c.value);
          default: return true;
        }
      });
    }
  }
  const ob = (constraints || []).find(c => c.__t === 'orderby') as OrderByC | undefined;
  if (ob) {
    out = [...out].sort((a, b) => {
      const av = a[ob.field], bv = b[ob.field];
      if (av === bv) return 0;
      const cmp = av < bv ? -1 : 1;
      return ob.dir === 'desc' ? -cmp : cmp;
    });
  }
  return out;
}

function makeQuerySnapshot(rows: any[]) {
  const docs = rows.map(r => ({ id: r.id, data: () => { const { id, ...rest } = r; return rest; }, exists: () => true }));
  return { docs, empty: docs.length === 0, size: docs.length, forEach: (fn: (d: any) => void) => docs.forEach(fn) };
}
function makeDocSnapshot(row: any | null, id: string) {
  return { id, exists: () => !!row, data: () => { if (!row) return undefined; const { id: _i, ...rest } = row; return rest; } };
}

async function fetchColl(path: string): Promise<any[]> {
  return await apiFetch(`/col/${path}`);
}
async function fetchDoc(path: string, id: string): Promise<any | null> {
  try { return await apiFetch(`/col/${path}/${id}`); }
  catch (e: any) { if (e.status === 404) return null; throw e; }
}

// onSnapshot(ref, cb) — ref may be a query, collection, or doc. Returns unsub.
export function onSnapshot(ref: any, cb: (snap: any) => void): () => void {
  let stopped = false;
  let timer: any = null;
  const isDoc = ref && ref.__t === 'doc';
  const path = ref.path;

  const tick = async () => {
    if (stopped) return;
    try {
      if (isDoc) {
        const row = await fetchDoc(path, ref.id);
        if (!stopped) cb(makeDocSnapshot(row, ref.id));
      } else {
        const rows = await fetchColl(path);
        const filtered = ref.__t === 'query' ? applyConstraints(rows, ref.constraints) : rows;
        if (!stopped) cb(makeQuerySnapshot(filtered));
      }
    } catch (e) {
      // swallow transient errors; keep polling
    } finally {
      if (!stopped) timer = setTimeout(tick, POLL_MS);
    }
  };
  tick();
  return () => { stopped = true; if (timer) clearTimeout(timer); };
}

export async function getDocs(ref: any) {
  const rows = await fetchColl(ref.path);
  const filtered = ref.__t === 'query' ? applyConstraints(rows, ref.constraints) : rows;
  return makeQuerySnapshot(filtered);
}
export async function getDoc(ref: DocRef) {
  const row = await fetchDoc(ref.path, ref.id);
  return makeDocSnapshot(row, ref.id);
}
export async function addDoc(coll: CollRef, data: any) {
  const { id } = await apiFetch(`/col/${coll.path}`, { method: 'POST', body: JSON.stringify(data || {}) });
  return { id, path: `${coll.path}/${id}` };
}
export async function setDoc(ref: DocRef, data: any, options?: { merge?: boolean }) {
  const merge = !!(options && options.merge);
  await apiFetch(`/col/${ref.path}/${ref.id}?merge=${merge}`, { method: 'PUT', body: JSON.stringify(data || {}) });
}
export async function updateDoc(ref: DocRef, data: any) {
  await apiFetch(`/col/${ref.path}/${ref.id}`, { method: 'PATCH', body: JSON.stringify(data || {}) });
}
export async function deleteDoc(ref: DocRef) {
  await apiFetch(`/col/${ref.path}/${ref.id}`, { method: 'DELETE' });
}

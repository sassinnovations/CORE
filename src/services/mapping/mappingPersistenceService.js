import axios from 'axios';

export const LIBRARY_KEY = 'new-mapping-library-v1';
export const SESSION_KEY = 'new-mapping-session-v1';

const memoryStore = new Map();

function canUse(storage) {
  if (!storage) return false;
  try {
    const probe = `${LIBRARY_KEY}-probe`;
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return true;
  } catch (error) {
    return false;
  }
}

function defaultLocal() {
  try {
    if (typeof localStorage !== 'undefined' && canUse(localStorage)) return localStorage;
  } catch (error) {
    return null;
  }
  return null;
}

function defaultSession() {
  try {
    if (typeof sessionStorage !== 'undefined' && canUse(sessionStorage)) return sessionStorage;
  } catch (error) {
    return null;
  }
  return null;
}

function readList(storage) {
  const raw = storage.getItem(LIBRARY_KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

function writeList(storage, list) {
  storage.setItem(LIBRARY_KEY, JSON.stringify(list));
}

export function transactionFromFileNames(...names) {
  const text = names.filter(Boolean).join(' ');
  const match = text.match(/(?:^|[^0-9])(\d{3})(?=[^0-9]|$)/);
  return match ? match[1] : '';
}

export function describeSavedMapping(record) {
  const inputName = record?.inputDefinition?.fileName || '';
  const outputName = record?.outputDefinition?.fileName || '';
  return {
    id: record?.id || '',
    name: record?.name || '',
    partner: String(record?.partnerName || '').trim(),
    partnerGsId: String(record?.partnerGsId || '').trim(),
    transaction: String(record?.transactionCode || '').trim() || transactionFromFileNames(inputName, outputName),
    files: [inputName || 'Input', outputName || 'Output'].join(' → '),
    savedAt: record?.savedAt || ''
  };
}

export function listSavedMappings(storage = defaultLocal()) {
  try {
    if (!storage) return memoryStore.get(LIBRARY_KEY) || [];
    return readList(storage).sort((a, b) => String(b.savedAt || '').localeCompare(String(a.savedAt || '')));
  } catch (error) {
    return [];
  }
}

export function getSavedMapping(id, storage = defaultLocal()) {
  return listSavedMappings(storage).find((item) => item.id === id) || null;
}

export function deleteSavedMapping(id, storage = defaultLocal()) {
  try {
    const list = listSavedMappings(storage).filter((item) => item.id !== id);
    if (storage) writeList(storage, list);
    else memoryStore.set(LIBRARY_KEY, list);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: 'The saved mapping could not be deleted on this browser.' };
  }
}

export function readSessionSnapshot(storage = defaultSession()) {
  try {
    if (!storage) return null;
    const raw = storage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

export function writeSessionSnapshot(payload, storage = defaultSession()) {
  try {
    if (!storage) return { ok: false, error: 'Browser session storage is not available.' };
    storage.setItem(SESSION_KEY, JSON.stringify(payload));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: 'This mapping session is too large to keep after a refresh.' };
  }
}

function upsertClient(record, storage) {
  const list = listSavedMappings(storage).filter((item) => item.id !== record.id);
  list.unshift(record);
  if (storage) writeList(storage, list);
  else memoryStore.set(LIBRARY_KEY, list);
}

export async function saveMappingRecord(record, options = {}) {
  const storage = options.storage === undefined ? defaultLocal() : options.storage;
  const saveUrl = options.saveUrl !== undefined ? options.saveUrl : process.env.VUE_APP_DEFINITION_MAPPING_SAVE_URL;
  if (!record || !record.name || !String(record.name).trim()) {
    return { ok: false, mode: 'client', error: 'Enter a mapping name before saving.' };
  }
  if (!record.inputDefinition?.schema && !record.outputDefinition?.schema) {
    return { ok: false, mode: 'client', error: 'Upload an input definition or an output definition before saving.' };
  }

  if (saveUrl && !options.forceClient) {
    try {
      const response = await axios.post(saveUrl, record, { headers: { 'Content-Type': 'application/json' } });
      if (!response || response.status < 200 || response.status >= 300) {
        return { ok: false, mode: 'remote', error: `Save failed${response ? ` (${response.status})` : ''}.` };
      }
      try {
        upsertClient(record, storage);
      } catch (error) {
        return {
          ok: true,
          mode: 'remote',
          warning: 'Saved on the server. The browser copy could not be updated.'
        };
      }
      return { ok: true, mode: 'remote' };
    } catch (error) {
      const status = error?.response?.status;
      const serverMessage = error?.response?.data?.message || error?.response?.data?.error;
      const detail = serverMessage || error?.message || 'The save request failed.';
      return {
        ok: false,
        mode: 'remote',
        error: status ? `Save failed (${status}). ${detail}` : `Save failed. ${detail}`
      };
    }
  }

  try {
    upsertClient(record, storage);
    return { ok: true, mode: 'client' };
  } catch (error) {
    return { ok: false, mode: 'client', error: 'The mapping could not be saved on this browser.' };
  }
}

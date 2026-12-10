import { getObject, listObjects, putObject, storageKeys } from '@/services/storage/s3Storage';

const MAPPING_PREFIX = 'mirth-input/mappings/';

function slug(value) {
  const cleaned = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned.slice(0, 80);
}

function formatToken(value) {
  return slug(String(value || '').replace(/\s+/g, '-')) || 'unknown';
}

function fileStem(fileName) {
  const base = String(fileName || '').trim().split(/[\\/]/).pop() || '';
  if (!base) return '';
  return base.replace(/\.[^.]+$/, '');
}

function dateStamp(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) {
    const now = new Date();
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('');
  }
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('');
}

export function mappingIdentityPrefix(record) {
  const partner = slug(record?.partnerName) || 'partner';
  const transaction = slug(record?.transactionCode) || 'txn';
  return `${partner}_${transaction}_`;
}

/** partner_transaction_inbound|outbound_filename_source_to_target_YYYYMMDD_.json */
export function mappingFileName(record) {
  const partner = slug(record?.partnerName) || 'partner';
  const transaction = slug(record?.transactionCode) || 'txn';
  const direction = record?.mappingDirection === 'in' ? 'inbound' : 'outbound';
  const filePart = slug(
    fileStem(record?.inputDefinition?.fileName)
      || fileStem(record?.outputDefinition?.fileName)
      || record?.transactionCode
      || record?.name
  ) || 'mapping';
  const source = formatToken(record?.sourceFormat || record?.inputFormat);
  const target = formatToken(record?.targetFormat || record?.outputFormat);
  const stamped = dateStamp(record?.savedAt);
  return `${partner}_${transaction}_${direction}_${filePart}_${source}_to_${target}_${stamped}_.json`;
}

export function mappingFileKey(record) {
  return storageKeys.mappingDefinition(mappingFileName(record));
}

function collectRules(schema, side, rules) {
  if (!schema || typeof schema !== 'object') return;
  if (schema.rule) {
    rules.push({
      side,
      fieldId: schema.id || '',
      path: schema.path || '',
      name: schema.displayName || schema.name || '',
      rule: schema.rule
    });
  }
  (schema.children || []).forEach((child) => collectRules(child, side, rules));
}

export function mappingSnapshot(record, key) {
  const rules = [];
  collectRules(record?.inputDefinition?.schema, 'source', rules);
  collectRules(record?.outputDefinition?.schema, 'target', rules);
  return {
    ...record,
    storageKey: key || mappingFileKey(record),
    rules
  };
}

function listedKey(file) {
  return String(file?.key || file?.reference || '').replace(/^\/+/, '');
}

function listedName(file) {
  const key = listedKey(file);
  const fromKey = key.split('/').pop() || '';
  return String(file?.fileName || fromKey);
}

function matchesPartnerTransaction(file, prefix) {
  if (!prefix) return false;
  const name = listedName(file).toLowerCase();
  const key = listedKey(file).toLowerCase();
  return name.startsWith(prefix.toLowerCase()) || key.includes(`/${prefix.toLowerCase()}`);
}

async function existingMappingKey(record) {
  const prefix = mappingIdentityPrefix(record);
  try {
    const listed = await listObjects(MAPPING_PREFIX);
    const match = (listed || []).find((file) => matchesPartnerTransaction(file, prefix));
    if (!match) return '';
    return listedKey(match) || '';
  } catch {
    const stored = String(record?.storageKey || '').trim();
    if (!stored) return '';
    try {
      await getObject(stored);
      return stored;
    } catch {
      return '';
    }
  }
}

export async function saveMappingFile(record) {
  const fileName = mappingFileName(record);
  const preferredKey = storageKeys.mappingDefinition(fileName);
  const foundKey = await existingMappingKey(record);
  const key = foundKey || preferredKey;
  const snapshot = mappingSnapshot(record, key);
  await putObject(key, JSON.stringify(snapshot));
  return {
    key,
    fileName: key.split('/').pop() || fileName,
    existed: Boolean(foundKey)
  };
}

import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { xml2js } from 'xml-js';

export const FORMAT_EXTENSIONS = {
  XML: ['xml'],
  X12: ['edi', 'x12', 'txt'],
  JSON: ['json'],
  CSV: ['csv'],
  'Flat File': ['txt', 'dat', 'flat'],
  EDIFACT: ['edi', 'edifact', 'txt'],
  IDoc: ['idoc', 'txt', 'xml'],
  HL7: ['hl7', 'txt'],
  TXT: ['txt'],
  Other: ['json', 'xml', 'csv', 'txt', 'dat', 'flat', 'edi', 'x12', 'edifact', 'idoc', 'hl7', 'xlsx', 'xls']
};
export const SUPPORTED_EXTENSIONS = Array.from(new Set(
  Object.values(FORMAT_EXTENSIONS).reduce((all, extensions) => all.concat(extensions), [])
));
export const SUPPORTED_FORMAT_LABEL = 'JSON, XML, Excel (.xlsx, .xls), CSV, TXT, EDI (.edi, .x12, .edifact), HL7 (.hl7), IDoc (.idoc), Flat File (.dat, .flat)';
export const DEFINITION_ACCEPT = SUPPORTED_EXTENSIONS.map((extension) => `.${extension}`).join(',');
export const MAX_DEFINITION_BYTES = 20 * 1024 * 1024;

const NAME_HEADERS = [
  'field', 'fieldname', 'field name', 'name', 'element', 'element name', 'elementname',
  'tag', 'column', 'column name', 'columnname', 'property', 'node', 'segment name'
];
const PATH_HEADERS = [
  'path', 'xpath', 'field path', 'fieldpath', 'full path', 'fullpath', 'json path', 'jsonpath', 'dot path'
];
const TYPE_HEADERS = ['type', 'datatype', 'data type', 'field type', 'fieldtype', 'data_type'];
const PARENT_HEADERS = [
  'parent', 'parent path', 'parentpath', 'parent field', 'parentfield', 'parent name',
  'parentname', 'parent segment', 'group'
];
const REPEAT_HEADERS = [
  'repeating', 'occurrence', 'occurrences', 'max occurs', 'maxoccurs', 'max_occurs',
  'array', 'isarray', 'is array', 'loop', 'cardinality'
];
const REQUIRED_HEADERS = ['required', 'mandatory', 'isrequired', 'is required'];
const DESCRIPTION_HEADERS = ['description', 'desc', 'comment', 'notes'];
const PREFERRED_SHEET = ['fields', 'schema', 'definition', 'elements', 'columns', 'structure', 'mapping'];

export function extensionOf(fileName) {
  const match = String(fileName || '').toLowerCase().match(/\.([a-z0-9]+)$/);
  return match ? match[1] : '';
}

export function fileBaseName(fileName) {
  const base = String(fileName || 'Document').replace(/^.*[\\/]/, '');
  const stripped = base.replace(/\.[^.]+$/, '');
  return stripped || 'Document';
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function countFields(schema) {
  if (!schema) return 0;
  let count = 0;
  const walk = (node, isRoot) => {
    const children = node.children || [];
    const leafRoot = isRoot && !children.length && node.type !== 'object' && node.type !== 'array';
    if (!isRoot || leafRoot) count += 1;
    children.forEach((child) => walk(child, false));
  };
  walk(schema, true);
  return count;
}

export function stampSchema(schema, role) {
  const copy = JSON.parse(JSON.stringify(schema));
  const walk = (node) => {
    node.id = `${role}:${node.path}`;
    (node.children || []).forEach(walk);
  };
  walk(copy);
  return copy;
}

export function readFileBuffer(file, onProgress) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.min(90, Math.round((event.loaded / event.total) * 90)));
      }
    };
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('The file could not be read.'));
    reader.readAsArrayBuffer(file);
  });
}

export async function parseDefinitionFile(file, role, onProgress) {
  if (!file) throw new Error('Choose a definition file.');
  const extension = extensionOf(file.name);
  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    throw new Error(`Unsupported file type .${extension || 'unknown'}. Upload a ${SUPPORTED_FORMAT_LABEL} definition.`);
  }
  if (!file.size) throw new Error('The file is empty.');
  if (file.size > MAX_DEFINITION_BYTES) {
    throw new Error('This file is larger than 20 MB. Upload a smaller definition.');
  }
  if (onProgress) onProgress(8);
  const buffer = await readFileBuffer(file, onProgress);
  if (onProgress) onProgress(92);
  return parseDefinitionBuffer({ buffer, fileName: file.name, role });
}

export function parseDefinitionBuffer({ buffer, fileName, role }) {
  assertRole(role);
  if (!buffer || buffer.byteLength === 0) throw new Error('The file is empty.');
  const extension = extensionOf(fileName);
  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    throw new Error(`Unsupported file type .${extension || 'unknown'}. Upload a ${SUPPORTED_FORMAT_LABEL} definition.`);
  }
  if (extension === 'xlsx' || extension === 'xls') {
    return finish(parseWorkbook(buffer, fileBaseName(fileName)), 'Excel', role, fileName);
  }
  const text = stripBom(new TextDecoder('utf-8').decode(buffer));
  return parseDefinitionText({ text, fileName, role });
}

export function parseDefinitionText({ text, fileName, role }) {
  assertRole(role);
  const extension = extensionOf(fileName);
  const body = stripBom(String(text || ''));
  if (!body.trim()) throw new Error('The file is empty.');
  const rootName = fileBaseName(fileName);

  if (extension === 'idoc' && looksLikeXml(body)) {
    return finish(parseXmlText(body, rootName), 'IDoc', role, fileName);
  }
  if (extension === 'json' || looksLikeJson(body)) {
    return finish(parseJsonText(body, rootName), 'JSON', role, fileName);
  }
  if (extension === 'xml' || looksLikeXml(body)) {
    return finish(parseXmlText(body, rootName), 'XML', role, fileName);
  }

  const message = readInterchange(body, extension, rootName);
  if (message) return finish(message.result, message.format, role, fileName);
  if (extension === 'edi' || extension === 'x12' || extension === 'edifact' || extension === 'hl7' || extension === 'idoc') {
    throw new Error(interchangeError(extension));
  }

  if (extension === 'txt' || extension === 'dat' || extension === 'flat') {
    const commentStripped = stripCommentLines(body);
    if (!commentStripped.trim()) throw new Error('The file is empty.');
    if (looksLikeJson(commentStripped)) return finish(parseJsonText(commentStripped, rootName), 'JSON', role, fileName);
    if (looksLikeXml(commentStripped)) return finish(parseXmlText(commentStripped, rootName), 'XML', role, fileName);
    const commentedMessage = readInterchange(commentStripped, extension, rootName);
    if (commentedMessage) return finish(commentedMessage.result, commentedMessage.format, role, fileName);
    const kind = extension === 'txt' ? 'txt' : 'flat';
    try {
      return finish(parseTabularText(commentStripped, rootName, kind), extension === 'txt' ? 'Text' : 'Flat File', role, fileName);
    } catch (error) {
      if (extension === 'txt') throw error;
      const sample = tryDelimitedSample(commentStripped, rootName);
      if (sample) return finish(sample, 'Flat File', role, fileName);
      throw error;
    }
  }
  return finish(parseTabularText(body, rootName, extension || 'csv'), 'CSV', role, fileName);
}

function assertRole(role) {
  if (role !== 'input' && role !== 'output' && role !== 'default') {
    throw new Error('A schema role is required.');
  }
}

function finish(result, format, role, fileName) {
  const warnings = result.warnings || [];
  normalizeFlags(result.schema);
  ensureUniquePaths(result.schema, warnings);
  const fieldCount = countFields(result.schema);
  if (!fieldCount) throw new Error('No fields were found in this definition.');
  return {
    schema: stampSchema(result.schema, role),
    format,
    warnings,
    fieldCount,
    fileName
  };
}

function stripBom(text) {
  return text && text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
}

function looksLikeJson(text) {
  const trimmed = text.trim();
  return trimmed.startsWith('{') || trimmed.startsWith('[');
}

function looksLikeXml(text) {
  return text.trim().startsWith('<');
}

function createNode(name, path, type) {
  return {
    id: '',
    name: String(name),
    segment: String(name),
    path: String(path),
    type: type || 'unknown',
    children: [],
    repeating: false,
    required: false,
    description: '',
    itemType: ''
  };
}

function normalizeFlags(node) {
  if (!node.children) node.children = [];
  if (node.type === 'array') node.repeating = true;
  node.children.forEach(normalizeFlags);
}

function ensureUniquePaths(root, warnings) {
  const seen = new Set();
  const walk = (node) => {
    const original = node.path;
    let next = original;
    let suffix = 2;
    while (seen.has(next)) {
      next = `${original}#${suffix}`;
      suffix += 1;
    }
    if (next !== original) {
      warnings.push(`Duplicate path "${original}" is stored as "${next}". The field name was kept.`);
      node.path = next;
    }
    seen.add(node.path);
    (node.children || []).forEach(walk);
  };
  walk(root);
}

function parseJsonText(text, rootName) {
  let value;
  try {
    value = JSON.parse(text);
  } catch (error) {
    throw new Error('This JSON file could not be parsed. Check that it is valid JSON.');
  }
  return parseJsonValue(value, rootName);
}

function parseJsonValue(value, rootName) {
  const warnings = [];
  if (value == null || typeof value !== 'object') {
    throw new Error('No fields were found in this definition.');
  }
  if (!Array.isArray(value) && typeof value.$schema === 'string') {
    const schema = fromJsonSchema(value, value.title || rootName, value.title || rootName, collectDefs(value), warnings, new Set());
    return { schema, warnings };
  }
  if (!Array.isArray(value) && isProvidedSchema(value)) {
    return { schema: normalizeProvidedSchema(value, rootName), warnings };
  }
  if (Array.isArray(value) && value.length && value.every((item) => item && typeof item === 'object' && !Array.isArray(item))) {
    const rows = objectsToRows(value);
    const headerIndex = findHeaderRow(rows);
    if (headerIndex !== -1) {
      const columns = recognizeColumns(rows[headerIndex]);
      const tableRows = [rows[headerIndex], ...rows.slice(headerIndex + 1)];
      return { schema: buildFromTable(tableRows, columns, rootName, warnings), warnings };
    }
  }
  const schema = Array.isArray(value)
    ? inferNode(rootName, value, rootName)
    : wrapObject(rootName, value);
  return { schema, warnings };
}

function isProvidedSchema(value) {
  return value
    && typeof value.name === 'string'
    && Array.isArray(value.children)
    && (typeof value.type === 'string' || typeof value.path === 'string');
}

function normalizeProvidedSchema(value, fallbackName, parentPath) {
  const name = String(value.name || '').trim();
  if (!name) throw new Error('The schema document contains a field without a name.');
  const path = value.path ? String(value.path) : (parentPath ? `${parentPath}.${name}` : name || fallbackName);
  const node = createNode(name, path, normalizeType(value.type || 'object'));
  node.repeating = Boolean(value.repeating);
  node.required = Boolean(value.required);
  node.description = value.description ? String(value.description) : '';
  node.itemType = value.itemType ? String(value.itemType) : '';
  node.children = (value.children || []).map((child) => normalizeProvidedSchema(child, name, path));
  return node;
}

function wrapObject(rootName, value) {
  const node = inferNode(rootName, value, rootName);
  node.name = rootName;
  node.path = rootName;
  return node;
}

function inferNode(name, value, path) {
  if (Array.isArray(value)) {
    const objects = value.filter((item) => item && typeof item === 'object' && !Array.isArray(item));
    if (objects.length) {
      const union = {};
      objects.forEach((item) => {
        Object.keys(item).forEach((key) => {
          if (!(key in union)) union[key] = item[key];
        });
      });
      return {
        ...createNode(name, path, 'array'),
        repeating: true,
        children: Object.keys(union).map((key) => inferNode(key, union[key], `${path}.${key}`))
      };
    }
    const first = value.find((item) => item != null);
    const node = createNode(name, path, 'array');
    node.repeating = true;
    node.itemType = inferPrimitive(first);
    return node;
  }
  if (value && typeof value === 'object') {
    return {
      ...createNode(name, path, 'object'),
      children: Object.keys(value).map((key) => inferNode(key, value[key], `${path}.${key}`))
    };
  }
  return createNode(name, path, inferPrimitive(value));
}

function inferPrimitive(value) {
  if (typeof value === 'string') return 'string';
  if (typeof value === 'number') return 'number';
  if (typeof value === 'boolean') return 'boolean';
  return 'unknown';
}

function collectDefs(schema) {
  return {
    ...(schema.definitions || {}),
    ...(schema.$defs || {})
  };
}

function fromJsonSchema(schema, name, path, defs, warnings, stack) {
  if (!schema || typeof schema !== 'object') return createNode(name, path, 'unknown');
  if (typeof schema.$ref === 'string') {
    if (stack.has(schema.$ref)) {
      warnings.push(`Circular reference ${schema.$ref} was not expanded.`);
      return createNode(name, path, 'unknown');
    }
    const resolved = resolveLocalRef(schema.$ref, defs);
    if (!resolved) {
      warnings.push(`Could not resolve ${schema.$ref}. No fields were added from that reference.`);
      return createNode(name, path, 'unknown');
    }
    stack.add(schema.$ref);
    const node = fromJsonSchema(resolved, name, path, defs, warnings, stack);
    stack.delete(schema.$ref);
    return node;
  }
  const declared = Array.isArray(schema.type) ? schema.type.find((item) => item !== 'null') : schema.type;
  if (schema.properties && (declared === 'object' || declared == null || declared === 'object')) {
    const required = new Set(schema.required || []);
    const node = createNode(name, path, 'object');
    node.children = Object.keys(schema.properties).map((key) => {
      const child = fromJsonSchema(schema.properties[key], key, `${path}.${key}`, defs, warnings, stack);
      child.required = required.has(key);
      return child;
    });
    return node;
  }
  if (declared === 'array' || schema.items) {
    const items = schema.items || {};
    if (items.properties || items.$ref || items.type === 'object') {
      const itemNode = fromJsonSchema(items, name, path, defs, warnings, stack);
      itemNode.type = 'array';
      itemNode.repeating = true;
      return itemNode;
    }
    const node = createNode(name, path, 'array');
    node.repeating = true;
    node.itemType = normalizeType(items.type || 'unknown');
    return node;
  }
  return createNode(name, path, normalizeType(declared || 'unknown'));
}

function resolveLocalRef(ref, defs) {
  const match = ref.match(/^#\/(?:definitions|\$defs)\/(.+)$/);
  if (!match) return null;
  return defs[match[1]] || null;
}

function parseXmlText(text, rootName) {
  let document;
  try {
    document = xml2js(text, { compact: true, ignoreComment: true, trim: true, nativeType: false });
  } catch (error) {
    throw new Error('This XML file could not be parsed.');
  }
  if (isXsd(document)) {
    throw new Error('This XML file looks like an XML Schema (XSD). XSD import is not enabled. Upload a sample XML document, or a definition table with Field Name and Path columns.');
  }
  const keys = Object.keys(document).filter((key) => !key.startsWith('_'));
  if (!keys.length) throw new Error('No fields were found in this definition.');
  if (keys.length === 1) {
    return { schema: xmlElementToNode(keys[0], document[keys[0]], keys[0]), warnings: [] };
  }
  const schema = createNode(rootName, rootName, 'object');
  schema.children = keys.map((key) => xmlElementToNode(key, document[key], `${rootName}.${key}`));
  return { schema, warnings: [] };
}

function isXsd(document) {
  const keys = Object.keys(document).filter((key) => !key.startsWith('_'));
  if (keys.length !== 1) return false;
  const rootName = keys[0].toLowerCase();
  if (!(rootName === 'schema' || rootName.endsWith(':schema'))) return false;
  const root = document[keys[0]];
  const attrText = Object.values((root && root._attributes) || {}).join(' ');
  if (/XMLSchema/.test(attrText)) return true;
  const childNames = root && typeof root === 'object' ? Object.keys(root) : [];
  return childNames.some((name) => /element|complextype|simpletype|sequence/i.test(name));
}

function xmlElementToNode(name, value, path) {
  if (Array.isArray(value)) {
    const merged = mergeXmlValues(value);
    const node = xmlElementToNode(name, merged, path);
    node.type = 'array';
    node.repeating = true;
    return node;
  }
  if (value == null || typeof value !== 'object') {
    return createNode(name, path, inferPrimitive(value));
  }
  const children = [];
  Object.keys(value._attributes || {}).forEach((attr) => {
    children.push(createNode(`@${attr}`, `${path}.@${attr}`, 'string'));
  });
  Object.keys(value).filter((key) => !key.startsWith('_')).forEach((key) => {
    children.push(xmlElementToNode(key, value[key], `${path}.${key}`));
  });
  if (!children.length) return createNode(name, path, 'string');
  const node = createNode(name, path, 'object');
  node.children = children;
  return node;
}

function mergeXmlValues(items) {
  const objects = items.filter((item) => item && typeof item === 'object' && !Array.isArray(item));
  if (!objects.length) return items[0];
  const merged = {};
  objects.forEach((item) => {
    Object.keys(item).forEach((key) => {
      if (merged[key] === undefined) {
        merged[key] = item[key];
        return;
      }
      if (key === '_attributes') {
        merged[key] = { ...merged[key], ...item[key] };
        return;
      }
      if (Array.isArray(item[key]) || Array.isArray(merged[key])) {
        const left = Array.isArray(merged[key]) ? merged[key] : [merged[key]];
        const right = Array.isArray(item[key]) ? item[key] : [item[key]];
        merged[key] = left.concat(right);
      }
    });
  });
  return merged;
}

const X12_ENVELOPES = {
  open: { ISA: 'ISA', GS: 'GS', ST: 'ST' },
  close: { IEA: 'ISA', GE: 'GS', SE: 'ST' }
};
const EDIFACT_ENVELOPES = {
  open: { UNB: 'UNB', UNG: 'UNG', UNH: 'UNH' },
  close: { UNZ: 'UNB', UNE: 'UNG', UNT: 'UNH' }
};

function stripCommentLines(body) {
  return String(body || '')
    .split(/\r?\n/)
    .filter((line) => {
      const trimmed = line.trim();
      return trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('//');
    })
    .join('\n');
}

function interchangeError(extension) {
  if (extension === 'hl7') return 'This HL7 file could not be read. It should start with an MSH segment.';
  if (extension === 'idoc') return 'This IDoc file could not be read. It should be an SAP IDoc or IDoc XML.';
  if (extension === 'x12') return 'This X12 file could not be read. It should start with an ISA segment.';
  if (extension === 'edifact') return 'This EDIFACT file could not be read. It should start with a UNA or UNB segment.';
  return 'This EDI file could not be read. It should be an X12 message starting with ISA, or an EDIFACT message starting with UNA or UNB.';
}

function readInterchange(text, extension, rootName) {
  const sniffable = ['edi', 'x12', 'edifact', 'hl7', 'idoc', 'txt', 'dat', 'flat', ''];
  if (!sniffable.includes(extension)) return null;
  const trimmed = String(text || '').trim();
  if (extension === 'x12') return wrapMessage(parseX12Text(trimmed, rootName, false), 'X12');
  if (extension === 'edifact') return wrapMessage(parseEdifactText(trimmed, rootName), 'EDIFACT');
  if (extension === 'hl7') return wrapMessage(parseHl7Text(trimmed, rootName), 'HL7');
  if (extension === 'idoc') return wrapMessage(parseIdocText(trimmed, rootName), 'IDoc');
  if (extension === 'edi') {
    if (looksLikeX12(trimmed)) return wrapMessage(parseX12Text(trimmed, rootName, false), 'X12');
    if (looksLikeEdifact(trimmed)) return wrapMessage(parseEdifactText(trimmed, rootName), 'EDIFACT');
    if (looksLikeHl7(trimmed)) return wrapMessage(parseHl7Text(trimmed, rootName), 'HL7');
    return null;
  }
  if (looksLikeX12(trimmed)) return wrapMessage(parseX12Text(trimmed, rootName, true), 'X12');
  if (looksLikeEdifact(trimmed)) return wrapMessage(parseEdifactText(trimmed, rootName), 'EDIFACT');
  if (looksLikeHl7(trimmed)) return wrapMessage(parseHl7Text(trimmed, rootName), 'HL7');
  if (looksLikeIdoc(trimmed)) return wrapMessage(parseIdocText(trimmed, rootName), 'IDoc');
  return null;
}

function wrapMessage(result, format) {
  return result ? { result, format } : null;
}

function looksLikeX12(text) {
  return /^ISA[^\sA-Za-z0-9]/.test(String(text || '').trim());
}

function looksLikeEdifact(text) {
  const trimmed = String(text || '').trim();
  return trimmed.startsWith('UNA') || /^UNB[^\sA-Za-z0-9]/.test(trimmed);
}

function looksLikeHl7(text) {
  return /^MSH[^\sA-Za-z0-9]/.test(String(text || '').trim());
}

function looksLikeIdoc(text) {
  const line = String(text || '').trim().split(/\r\n|\n|\r/).find((item) => item.trim());
  if (!line) return false;
  return /^EDI_DC40(?:\s|$)/.test(line) || /^E[12][A-Z0-9]{4,}(?:\s|$)/.test(line);
}

function isDelimiter(char) {
  return !!char && !/[A-Za-z0-9\s]/.test(char);
}

function parseX12Text(text, rootName, strict) {
  const segments = tokenizeX12(text, strict);
  if (!segments) return null;
  const warnings = [];
  return { schema: schemaFromSegments(segments, rootName, X12_ENVELOPES, warnings), warnings };
}

function tokenizeX12(text, strict) {
  const body = String(text || '').trim();
  if (!looksLikeX12(body)) return null;
  const elementSep = body[3];
  if (strict && elementSep !== '*' && elementSep !== '|' && elementSep !== '\u001D') return null;
  let separatorAt = 3;
  for (let count = 1; count < 16; count += 1) {
    separatorAt = body.indexOf(elementSep, separatorAt + 1);
    if (separatorAt === -1) return null;
  }
  const componentSep = body[separatorAt + 1];
  const segmentTerm = body[separatorAt + 2];
  if (!componentSep || !isDelimiter(segmentTerm) || segmentTerm === elementSep) return null;
  if (strict && !['~', '\n', '\r', '\'', '\u001C'].includes(segmentTerm)) return null;
  const segments = splitReleased(body, segmentTerm, '')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => tokenizeSegment(part, elementSep, componentSep, ''))
    .filter(Boolean);
  if (!segments.length || segments[0].id !== 'ISA') return null;
  return segments;
}

function parseEdifactText(text, rootName) {
  const segments = tokenizeEdifact(text);
  if (!segments) return null;
  const warnings = [];
  return { schema: schemaFromSegments(segments, rootName, EDIFACT_ENVELOPES, warnings), warnings };
}

function tokenizeEdifact(text) {
  let body = String(text || '').trim();
  let componentSep = ':';
  let elementSep = '+';
  let release = '?';
  let segmentTerm = '\'';
  if (body.startsWith('UNA')) {
    if (body.length < 9) return null;
    componentSep = body[3];
    elementSep = body[4];
    release = body[6];
    segmentTerm = body[8];
    if (!isDelimiter(elementSep) || !isDelimiter(segmentTerm)) return null;
    body = body.slice(9).trim();
  } else if (!looksLikeEdifact(body)) {
    return null;
  }
  const segments = splitReleased(body, segmentTerm, release)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => tokenizeSegment(part, elementSep, componentSep, release))
    .filter(Boolean);
  if (!segments.length || segments[0].id !== 'UNB') return null;
  return segments;
}

function tokenizeSegment(raw, elementSep, componentSep, release) {
  const parts = splitReleased(raw, elementSep, release);
  const id = String(parts.shift() || '').trim();
  if (!/^[A-Z][A-Z0-9]{1,9}$/.test(id)) return null;
  while (parts.length && parts[parts.length - 1] === '') parts.pop();
  return {
    id,
    elements: parts.map((part) => splitComponents(part, componentSep, release))
  };
}

function splitComponents(value, componentSep, release) {
  if (!componentSep || value === componentSep || !String(value).includes(componentSep)) return [value];
  const parts = splitReleased(value, componentSep, release);
  return parts.length ? parts : [value];
}

function splitReleased(text, separator, release) {
  if (!separator) return [String(text || '')];
  const parts = [];
  let current = '';
  const source = String(text || '');
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (release && char === release) {
      if (index + 1 < source.length) {
        current += source[index + 1];
        index += 1;
      }
      continue;
    }
    if (char === separator) {
      parts.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  parts.push(current);
  return parts;
}

function schemaFromSegments(segments, rootName, envelopes, warnings) {
  const root = createNode(rootName, rootName, 'object');
  const stack = [{ node: root, tag: '' }];
  segments.forEach((segment) => {
    const closeTag = envelopes.close[segment.id];
    if (closeTag) {
      let frameIndex = stack.length - 1;
      while (frameIndex > 0 && stack[frameIndex].tag !== closeTag) frameIndex -= 1;
      const parent = frameIndex > 0 ? stack[frameIndex].node : stack[stack.length - 1].node;
      addSegmentNode(parent, segment);
      if (frameIndex > 0) {
        if (stack.length - frameIndex > 1) {
          warnings.push(`Segment ${segment.id} closed ${closeTag} while inner segments were still open.`);
        }
        stack.splice(frameIndex);
      }
      return;
    }
    const parent = stack[stack.length - 1].node;
    const node = addSegmentNode(parent, segment);
    if (envelopes.open[segment.id]) stack.push({ node, tag: segment.id });
  });
  if (stack.length > 1) warnings.push('The file ended before every envelope segment was closed.');
  if (!root.children.length) throw new Error('No fields were found in this definition.');
  return root;
}

function addSegmentNode(parent, segment) {
  const existing = (parent.children || []).find((child) => child.segment === segment.id);
  if (existing) {
    existing.repeating = true;
    mergeSegmentElements(existing, segment);
    return existing;
  }
  const path = `${parent.path}.${segment.id}`;
  const node = createNode(segment.id, path, 'object');
  node.segment = segment.id;
  node.children = buildElementNodes(segment, path);
  parent.children.push(node);
  return node;
}

function buildElementNodes(segment, parentPath) {
  return segment.elements.map((parts, index) => elementNode(segment.id, index, parts, parentPath));
}

function elementNode(segmentId, index, parts, parentPath) {
  const name = `${segmentId}${String(index + 1).padStart(2, '0')}`;
  const path = `${parentPath}.${name}`;
  if (parts.length > 1) {
    const node = createNode(name, path, 'object');
    node.segment = name;
    node.children = parts.map((part, partIndex) => {
      const sub = `${name}${String(partIndex + 1).padStart(2, '0')}`;
      return createNode(sub, `${path}.${sub}`, 'string');
    });
    return node;
  }
  const node = createNode(name, path, 'string');
  node.segment = name;
  return node;
}

function mergeSegmentElements(node, segment) {
  segment.elements.forEach((parts, index) => {
    const name = `${segment.id}${String(index + 1).padStart(2, '0')}`;
    const child = node.children.find((item) => item.name === name);
    if (!child) {
      node.children.push(elementNode(segment.id, index, parts, node.path));
      return;
    }
    if (parts.length > 1 && (!child.children || !child.children.length)) {
      const replacement = elementNode(segment.id, index, parts, node.path);
      node.children.splice(node.children.indexOf(child), 1, replacement);
      return;
    }
    if (parts.length > 1) {
      parts.forEach((part, partIndex) => {
        const sub = `${child.name}${String(partIndex + 1).padStart(2, '0')}`;
        if (!child.children.find((item) => item.name === sub)) {
          child.children.push(createNode(sub, `${child.path}.${sub}`, 'string'));
        }
      });
    }
  });
}

function parseHl7Text(text, rootName) {
  const lines = String(text || '').trim().split(/\r\n|\n|\r/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length || !looksLikeHl7(lines[0]) || lines[0].length < 8) return null;
  const fieldSep = lines[0][3];
  const encoding = splitHl7(lines[0], fieldSep, '\\')[1] || '^~\\&';
  const componentSep = encoding[0] || '^';
  const repetitionSep = encoding[1] || '~';
  const escapeChar = encoding[2] || '\\';
  const subSep = encoding[3] || '&';
  const segments = lines.map((line) => tokenizeHl7Segment(line, fieldSep, componentSep, repetitionSep, escapeChar)).filter(Boolean);
  if (!segments.length || segments[0].id !== 'MSH') return null;
  return { schema: schemaFromHl7(segments, rootName, subSep), warnings: [] };
}

function tokenizeHl7Segment(line, fieldSep, componentSep, repetitionSep, escapeChar) {
  const raw = splitHl7(line, fieldSep, escapeChar);
  const id = raw[0];
  if (!/^[A-Z][A-Z0-9]{1,9}$/.test(id)) return null;
  const values = id === 'MSH' ? [fieldSep].concat(raw.slice(1)) : raw.slice(1);
  while (values.length && values[values.length - 1] === '') values.pop();
  return {
    id,
    elements: values.map((value, index) => {
      if (id === 'MSH' && index < 2) return { components: [value], repeating: false };
      const repetitions = splitHl7(value, repetitionSep, escapeChar);
      const components = splitHl7(repetitions[0] || '', componentSep, escapeChar);
      while (components.length > 1 && components[components.length - 1] === '') components.pop();
      return { components, repeating: repetitions.length > 1 };
    })
  };
}

function splitHl7(text, separator, escapeChar) {
  if (!separator) return [String(text || '')];
  const parts = [];
  let current = '';
  const source = String(text || '');
  for (let index = 0; index < source.length; index += 1) {
    if (escapeChar && source[index] === escapeChar) {
      const end = source.indexOf(escapeChar, index + 1);
      if (end !== -1) {
        current += source.slice(index, end + 1);
        index = end;
        continue;
      }
    }
    if (source[index] === separator) {
      parts.push(current);
      current = '';
      continue;
    }
    current += source[index];
  }
  parts.push(current);
  return parts;
}

function schemaFromHl7(segments, rootName, subSep) {
  const root = createNode(rootName, rootName, 'object');
  segments.forEach((segment) => {
    const existing = root.children.find((child) => child.segment === segment.id);
    if (existing) {
      existing.repeating = true;
      mergeHl7Fields(existing, segment, subSep);
      return;
    }
    const path = `${root.path}.${segment.id}`;
    const node = createNode(segment.id, path, 'object');
    node.segment = segment.id;
    node.children = segment.elements.map((field, index) => hl7FieldNode(segment.id, index, field, path, subSep));
    root.children.push(node);
  });
  if (!root.children.length) throw new Error('No fields were found in this definition.');
  return root;
}

function mergeHl7Fields(node, segment, subSep) {
  segment.elements.forEach((field, index) => {
    const name = `${segment.id}-${index + 1}`;
    if (!node.children.find((child) => child.name === name)) {
      node.children.push(hl7FieldNode(segment.id, index, field, node.path, subSep));
    }
  });
}

function hl7FieldNode(segmentId, index, field, parentPath, subSep) {
  const name = `${segmentId}-${index + 1}`;
  const path = `${parentPath}.${name}`;
  const components = field.components || [''];
  const hasSubcomponents = components.some((component) => subSep && String(component).includes(subSep));
  if (components.length <= 1 && !hasSubcomponents) {
    const node = createNode(name, path, 'string');
    node.repeating = Boolean(field.repeating);
    return node;
  }
  const node = createNode(name, path, 'object');
  node.repeating = Boolean(field.repeating);
  node.children = components.map((component, componentIndex) => {
    const subName = `${name}.${componentIndex + 1}`;
    const subPath = `${path}.${subName}`;
    const pieces = subSep ? String(component).split(subSep) : [component];
    if (pieces.length > 1) {
      const subNode = createNode(subName, subPath, 'object');
      subNode.children = pieces.map((piece, pieceIndex) => {
        const pieceName = `${subName}.${pieceIndex + 1}`;
        return createNode(pieceName, `${subPath}.${pieceName}`, 'string');
      });
      return subNode;
    }
    return createNode(subName, subPath, 'string');
  });
  return node;
}

function parseIdocText(text, rootName) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return null;
  if (looksLikeXml(trimmed)) return parseXmlText(trimmed, rootName);
  const segments = trimmed.split(/\r\n|\n|\r/).map((line) => {
    const match = line.trimEnd().match(/^([A-Z][A-Z0-9_]{2,29})(?:\s+(.*))?$/);
    if (!match) return null;
    const rest = match[2] || '';
    let values = [];
    if (rest.includes('\t')) values = rest.split('\t');
    else if (rest.includes('|')) values = rest.split('|');
    else if (rest.includes(';')) values = rest.split(';');
    else if (rest) values = [rest];
    while (values.length && String(values[values.length - 1]).trim() === '') values.pop();
    return { id: match[1], elements: values.map((value) => [String(value).trim()]) };
  }).filter(Boolean);
  if (!segments.length) return null;
  return {
    schema: schemaFromSegments(segments, rootName, { open: {}, close: {} }, []),
    warnings: []
  };
}

function tryDelimitedSample(text, rootName) {
  const parsed = Papa.parse(text, {
    header: false,
    skipEmptyLines: 'greedy',
    delimitersToGuess: [',', '\t', '|', ';']
  });
  const rows = (parsed.data || []).map((row) => (Array.isArray(row) ? row : [row]));
  if (rows.length < 2) return null;
  const headers = rows[0].map((cell) => String(cell || '').trim());
  const named = headers.filter(Boolean);
  if (named.length < 2 || new Set(named).size !== named.length) return null;
  const entries = headers.map((name, index) => ({
    name,
    path: '',
    type: inferColumnType(rows.slice(1).map((row) => row[index])),
    parent: '',
    repeating: false,
    required: false,
    description: ''
  })).filter((entry) => entry.name);
  if (entries.length < 2) return null;
  return {
    schema: schemaFromFlat(entries, rootName),
    warnings: ['Field names were taken from the first row of the flat file.']
  };
}

function inferColumnType(values) {
  const present = values.map((value) => String(value == null ? '' : value).trim()).filter(Boolean);
  if (present.length && present.every((value) => /^-?\d+(\.\d+)?$/.test(value))) return 'number';
  return 'string';
}

function parseTabularText(text, rootName, kind) {
  const parsed = Papa.parse(text, {
    header: false,
    skipEmptyLines: 'greedy',
    delimitersToGuess: [',', '\t', '|', ';']
  });
  if (parsed.errors && parsed.errors.length && (!parsed.data || !parsed.data.length)) {
    throw new Error('This file could not be read as a table.');
  }
  const rows = (parsed.data || []).map((row) => (Array.isArray(row) ? row : [row]));
  const pathSchema = tryPathLines(rows, rootName);
  if (pathSchema) return pathSchema;
  const headerIndex = findHeaderRow(rows);
  if (headerIndex === -1) {
    throw new Error(tabularError(rows, kind));
  }
  const warnings = [];
  const columns = recognizeColumns(rows[headerIndex]);
  const tableRows = [rows[headerIndex], ...rows.slice(headerIndex + 1)];
  return { schema: buildFromTable(tableRows, columns, rootName, warnings), warnings };
}

function tabularError(rows, kind) {
  const header = (rows[0] || []).map((cell) => String(cell || '').trim()).filter(Boolean).slice(0, 8);
  const found = header.length ? header.join(', ') : 'no columns';
  const label = kind === 'txt' ? 'text file' : (kind === 'flat' ? 'flat file' : 'table');
  return `This ${label} does not use a recognized definition layout. Found columns: ${found}. Include Field Name, Path, or Parent columns, or upload JSON or XML.`;
}

function tryPathLines(rows, rootName) {
  if (!rows.length || rows.some((row) => row.filter((cell) => String(cell || '').trim()).length > 1)) return null;
  const lines = rows.map((row) => String(row[0] || '').trim()).filter(Boolean);
  if (!lines.length) return null;
  const pathLike = lines.filter((line) => /[./\\>]/.test(line.split(/\s+|\|/)[0]));
  if (pathLike.length !== lines.length) return null;
  const warnings = [];
  const entries = lines.map((line) => {
    const parts = line.split(/\s*\|\s*|\t+/);
    const pathPart = parts[0].trim();
    const typePart = parts[1] ? parts[1].trim() : '';
    const spaced = pathPart.split(/\s+/);
    const path = typePart ? pathPart : (spaced.length > 1 && !/[./\\>]/.test(spaced[spaced.length - 1]) ? spaced.slice(0, -1).join(' ') : pathPart);
    const type = typePart || (spaced.length > 1 && path !== pathPart ? spaced[spaced.length - 1] : '');
    return { name: '', path, type: normalizeType(type), repeating: false, required: false, description: '' };
  });
  return { schema: schemaFromPathEntries(entries, rootName, warnings), warnings };
}

function parseWorkbook(buffer, rootName) {
  let workbook;
  try {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    workbook = XLSX.read(bytes, { type: 'array' });
  } catch (error) {
    throw new Error('This Excel file could not be read.');
  }
  const sheets = workbook.SheetNames.map((name) => ({
    name,
    rows: trimSheet(XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, defval: '', raw: false }))
  })).filter((sheet) => sheet.rows.length);

  if (!sheets.length) throw new Error('The file is empty.');

  const analyzed = sheets.map((sheet) => {
    const headerIndex = findHeaderRow(sheet.rows);
    const columns = headerIndex === -1 ? null : recognizeColumns(sheet.rows[headerIndex]);
    return { ...sheet, headerIndex, columns };
  });
  const recognized = analyzed.filter((sheet) => sheet.columns);
  const warnings = [];
  const ignored = analyzed.filter((sheet) => !sheet.columns).map((sheet) => sheet.name);

  if (!recognized.length) {
    throw new Error(workbookError(analyzed));
  }

  const joined = tryJoinSheets(recognized, rootName, warnings);
  if (joined) {
    ignored.forEach((name) => warnings.push(`Worksheet "${name}" was ignored because it has no Field Name or Path column.`));
    return { schema: joined, warnings };
  }

  let chosen = null;
  if (recognized.length === 1) {
    chosen = recognized[0];
  } else {
    const preferred = recognized.filter((sheet) => PREFERRED_SHEET.some((token) => sheet.name.toLowerCase().includes(token)));
    const withPath = recognized.filter((sheet) => sheet.columns.path != null);
    if (preferred.length === 1) chosen = preferred[0];
    else if (withPath.length === 1) chosen = withPath[0];
  }

  if (!chosen) throw new Error(workbookError(analyzed));
  if (recognized.length > 1) {
    warnings.push(`Used worksheet "${chosen.name}". Other definition worksheets were not combined because their relationship was not explicit.`);
  }
  ignored.forEach((name) => warnings.push(`Worksheet "${name}" was ignored because it has no Field Name or Path column.`));
  const tableRows = [chosen.rows[chosen.headerIndex], ...chosen.rows.slice(chosen.headerIndex + 1)];
  return { schema: buildFromTable(tableRows, chosen.columns, rootName, warnings), warnings };
}

function workbookError(sheets) {
  const detail = sheets.map((sheet) => {
    const headers = (sheet.rows[0] || []).map((value) => String(value || '').trim()).filter(Boolean).slice(0, 8);
    return `${sheet.name} (${headers.join(', ') || 'no headers'})`;
  }).join('; ');
  return `This workbook does not have one clear definition layout. Found worksheets: ${detail}. Use a sheet with Field Name, Path, and Data Type columns, or upload JSON or XML.`;
}

function trimSheet(rows) {
  return (rows || [])
    .map((row) => {
      const copy = (Array.isArray(row) ? row : []).map((value) => (value == null ? '' : value));
      while (copy.length && String(copy[copy.length - 1]).trim() === '') copy.pop();
      return copy;
    })
    .filter((row) => row.some((value) => String(value).trim() !== ''));
}

function findHeaderRow(rows) {
  const limit = Math.min(rows.length, 8);
  for (let index = 0; index < limit; index += 1) {
    if (recognizeColumns(rows[index])) return index;
  }
  return -1;
}

function recognizeColumns(headerCells) {
  if (!headerCells || !headerCells.length) return null;
  const headers = headerCells.map(normHeader);
  const find = (aliases) => headers.findIndex((header) => aliases.includes(header));
  let name = find(NAME_HEADERS);
  let parent = find(PARENT_HEADERS);
  const path = find(PATH_HEADERS);
  const type = find(TYPE_HEADERS);
  const repeat = find(REPEAT_HEADERS);
  const required = find(REQUIRED_HEADERS);
  const description = find(DESCRIPTION_HEADERS);
  const segment = headers.findIndex((header) => header === 'segment');
  const element = headers.findIndex((header) => header === 'element' || header === 'element name');

  if (element !== -1 && segment !== -1) {
    name = element;
    parent = segment;
  } else if (name === -1 && segment !== -1) {
    name = segment;
  }
  if (parent === name) parent = -1;
  if (name === -1 && path === -1) return null;
  return {
    name: name === -1 ? null : name,
    path: path === -1 ? null : path,
    type: type === -1 ? null : type,
    parent: parent === -1 ? null : parent,
    repeat: repeat === -1 ? null : repeat,
    required: required === -1 ? null : required,
    description: description === -1 ? null : description
  };
}

function normHeader(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[_./-]+/g, ' ')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tryJoinSheets(sheets, rootName, warnings) {
  if (sheets.length < 2) return null;
  const parents = sheets.filter((sheet) => sheet.columns.name != null && sheet.columns.parent == null && sheet.columns.path == null);
  const children = sheets.filter((sheet) => sheet.columns.name != null && sheet.columns.parent != null && sheet.columns.path == null);
  if (parents.length !== 1 || children.length !== 1) return null;
  const parentRows = tableEntries(parents[0]);
  const childRows = tableEntries(children[0]);
  const parentNames = new Set(parentRows.map((row) => row.name).filter(Boolean));
  const refs = childRows.map((row) => row.parent).filter(Boolean);
  if (parentNames.size < 1 || refs.length < 1) return null;
  const matched = refs.filter((ref) => parentNames.has(ref)).length;
  if (matched / refs.length < 0.8) return null;

  const skipped = childRows.filter((row) => row.parent && !parentNames.has(row.parent));
  if (skipped.length) {
    warnings.push(`${skipped.length} row${skipped.length === 1 ? '' : 's'} in "${children[0].name}" were skipped because the parent was not in "${parents[0].name}".`);
  }
  warnings.push(`Joined worksheet "${children[0].name}" onto "${parents[0].name}" using the parent column.`);
  const entries = [
    ...parentRows.map((row) => ({ ...row, parent: '', key: row.name })),
    ...childRows
      .filter((row) => row.parent && parentNames.has(row.parent))
      .map((row) => ({ ...row, key: `${row.parent}.${row.name}` }))
  ];
  return schemaFromParents(entries, rootName, warnings);
}

function buildFromTable(rows, columns, rootName, warnings) {
  const entries = rows.slice(1).map((row) => ({
    name: cell(row, columns.name),
    path: cell(row, columns.path),
    type: normalizeType(cell(row, columns.type)),
    parent: cell(row, columns.parent),
    repeating: parseRepeating(cell(row, columns.repeat), cell(row, columns.type)),
    required: parseRequired(cell(row, columns.required)),
    description: cell(row, columns.description)
  })).filter((entry) => entry.name || entry.path);

  if (!entries.length) throw new Error('No fields were found in this definition.');
  if (columns.path != null && columns.parent != null) {
    warnings.push('Path values were used for hierarchy. The parent column was not applied.');
  }
  if (columns.path != null) return schemaFromPathEntries(entries, rootName, warnings);
  if (columns.parent != null) {
    return schemaFromParents(entries.map((entry) => ({
      ...entry,
      key: entry.parent ? `${entry.parent}.${entry.name || entry.path}` : (entry.name || entry.path)
    })), rootName, warnings);
  }
  return schemaFromFlat(entries, rootName);
}

function tableEntries(sheet) {
  const rows = [sheet.rows[sheet.headerIndex], ...sheet.rows.slice(sheet.headerIndex + 1)];
  return rows.slice(1).map((row) => ({
    name: cell(row, sheet.columns.name),
    path: cell(row, sheet.columns.path),
    type: normalizeType(cell(row, sheet.columns.type)),
    parent: cell(row, sheet.columns.parent),
    repeating: parseRepeating(cell(row, sheet.columns.repeat), cell(row, sheet.columns.type)),
    required: parseRequired(cell(row, sheet.columns.required)),
    description: cell(row, sheet.columns.description)
  })).filter((entry) => entry.name || entry.path);
}

function cell(row, index) {
  if (index == null || index < 0 || !row) return '';
  return row[index] == null ? '' : String(row[index]).trim();
}

function schemaFromFlat(entries, rootName) {
  const root = createNode(rootName, rootName, 'object');
  root.children = entries.filter((entry) => entry.name).map((entry) => {
    const node = createNode(entry.name, `${rootName}.${entry.name}`, entry.type || 'unknown');
    node.repeating = entry.repeating || entry.type === 'array';
    node.required = entry.required;
    node.description = entry.description;
    return node;
  });
  return root;
}

function schemaFromPathEntries(entries, fallbackRoot, warnings) {
  const parsed = entries.map((entry) => ({
    ...entry,
    segments: splitPathSegments(entry.path || entry.name)
  })).filter((entry) => entry.segments.length);
  if (!parsed.length) throw new Error('No fields were found in this definition.');
  const first = parsed[0].segments[0].name;
  const shared = parsed.every((entry) => entry.segments[0] && entry.segments[0].name === first);
  const root = createNode(shared ? first : fallbackRoot, shared ? first : fallbackRoot, 'object');

  parsed.forEach((entry) => {
    const segments = shared ? entry.segments.slice(1) : entry.segments;
    if (!segments.length) {
      applyMeta(root, entry);
      return;
    }
    let parent = root;
    segments.forEach((segment, index) => {
      const isLeaf = index === segments.length - 1;
      const path = `${parent.path}.${segment.name}`;
      let child = parent.children.find((item) => item.segment === segment.name);
      if (!child) {
        child = createNode(isLeaf && entry.name ? entry.name : segment.name, path, isLeaf ? (entry.type || 'unknown') : 'object');
        child.segment = segment.name;
        parent.children.push(child);
      } else if (isLeaf && entry.name) {
        child.name = entry.name;
        warnings.push(`Duplicate definition for path "${path}". The last row was used.`);
      }
      if (segment.repeating) child.repeating = true;
      if (isLeaf) applyMeta(child, entry);
      parent = child;
    });
  });
  return root;
}

function splitPathSegments(value) {
  return String(value || '')
    .split(/\s*>\s*|[./\\]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => ({
      name: part.replace(/\[\]$/, ''),
      repeating: /\[\]$/.test(part)
    }))
    .filter((part) => part.name);
}

function applyMeta(node, entry) {
  if (entry.type && entry.type !== 'unknown') node.type = entry.type;
  if (entry.repeating || entry.type === 'array') node.repeating = true;
  if (entry.required) node.required = true;
  if (entry.description) node.description = entry.description;
}

function schemaFromParents(entries, rootName, warnings) {
  const nodes = new Map();
  entries.forEach((entry) => {
    const key = entry.key || entry.name;
    if (!key) return;
    if (nodes.has(key)) warnings.push(`Duplicate field "${entry.name || key}". The last row was used.`);
    nodes.set(key, { ...entry, key, childNodes: [] });
  });
  const roots = [];
  nodes.forEach((node) => {
    if (!node.parent) {
      roots.push(node);
      return;
    }
    if (node.parent === node.key || node.parent === node.name) {
      warnings.push(`Field "${node.name}" refers to itself as a parent and was placed under the document root.`);
      roots.push(node);
      return;
    }
    const parent = resolveParent(nodes, node.parent);
    if (parent === 'ambiguous') {
      warnings.push(`Field "${node.name}" lists parent "${node.parent}", which matches more than one field. It was placed under the document root.`);
      roots.push(node);
      return;
    }
    if (!parent) {
      warnings.push(`Field "${node.name}" lists parent "${node.parent}", which is not in the file. It was placed under the document root.`);
      roots.push(node);
      return;
    }
    parent.childNodes.push(node);
  });
  const root = createNode(rootName, rootName, 'object');
  root.children = roots.map((node) => parentNodeToSchema(node, rootName, warnings, new Set())).filter(Boolean);
  return root;
}

function resolveParent(nodes, parentKey) {
  if (nodes.has(parentKey)) return nodes.get(parentKey);
  const matches = [];
  nodes.forEach((node) => {
    if (node.name === parentKey) matches.push(node);
  });
  if (matches.length === 1) return matches[0];
  if (matches.length > 1) return 'ambiguous';
  return null;
}

function parentNodeToSchema(entry, parentPath, warnings, stack) {
  if (stack.has(entry.key)) {
    warnings.push(`Field "${entry.name}" is part of a circular parent relationship and was skipped.`);
    return null;
  }
  stack.add(entry.key);
  const path = `${parentPath}.${entry.name}`;
  const node = createNode(entry.name, path, entry.type || 'unknown');
  node.repeating = Boolean(entry.repeating);
  node.required = Boolean(entry.required);
  node.description = entry.description || '';
  node.children = (entry.childNodes || []).map((child) => parentNodeToSchema(child, path, warnings, stack)).filter(Boolean);
  stack.delete(entry.key);
  return node;
}

function objectsToRows(list) {
  const headers = [];
  list.forEach((item) => {
    Object.keys(item).forEach((key) => {
      if (!headers.includes(key)) headers.push(key);
    });
  });
  return [headers, ...list.map((item) => headers.map((header) => item[header] ?? ''))];
}

function normalizeType(raw) {
  if (raw == null || String(raw).trim() === '') return 'unknown';
  const original = String(raw).trim();
  const token = original.toLowerCase();
  const synonyms = {
    str: 'string',
    text: 'string',
    varchar: 'string',
    char: 'string',
    int: 'number',
    integer: 'number',
    decimal: 'number',
    float: 'number',
    double: 'number',
    numeric: 'number',
    bool: 'boolean',
    datetime: 'date',
    timestamp: 'date',
    time: 'date',
    group: 'object',
    complex: 'object',
    record: 'object',
    segment: 'object',
    repeating: 'array',
    loop: 'array',
    list: 'array'
  };
  return synonyms[token] || original;
}

function parseRepeating(value, type) {
  if (normalizeType(type) === 'array') return true;
  if (value == null || String(value).trim() === '') return false;
  const token = String(value).trim().toLowerCase();
  if (['y', 'yes', 'true', '1', 'repeating', 'array'].includes(token)) return true;
  const asNumber = Number(token);
  if (Number.isFinite(asNumber)) return asNumber > 1 || asNumber === -1;
  return false;
}

function parseRequired(value) {
  const token = String(value || '').trim().toLowerCase();
  return ['y', 'yes', 'true', '1', 'required', 'mandatory'].includes(token);
}

export function cloneSchema(schema) {
  return JSON.parse(JSON.stringify(schema));
}

export function locateNode(schema, id, parent = null) {
  if (!schema) return null;
  if (schema.id === id) {
    const index = parent ? (parent.children || []).findIndex((child) => child.id === id) : -1;
    return { parent, node: schema, index };
  }
  const children = schema.children || [];
  for (let index = 0; index < children.length; index += 1) {
    const found = locateNode(children[index], id, schema);
    if (found) return found;
  }
  return null;
}

export function collectIds(node, ids = []) {
  if (!node) return ids;
  if (node.id) ids.push(node.id);
  (node.children || []).forEach((child) => collectIds(child, ids));
  return ids;
}

export function updateSchemaField(schema, id, patch) {
  const next = cloneSchema(schema);
  const located = locateNode(next, id);
  if (!located) return next;
  const node = located.node;
  const label = String(patch.label || '').trim();
  if (!label) return next;
  node.name = label;
  node.displayName = String(patch.displayName || '').trim();
  node.description = String(patch.description || '').trim();
  node.segmentName = String(patch.segment || '').trim();
  node.elementCode = String(patch.elementCode || '').trim();
  node.elementId = String(patch.elementId || '').trim();
  node.type = String(patch.dataType || '').trim() || 'string';
  node.required = isRequired(patch.required);
  node.repeating = Boolean(patch.isLoop) || node.type === 'array';
  node.attribute = Boolean(patch.isAttribute);
  node.minOccurs = String(patch.minOccurs ?? '').trim();
  node.maxOccurs = String(patch.maxOccurs ?? '').trim();
  node.length = String(patch.length || '').trim();
  if (node.repeating) node.type = node.type === 'array' ? 'array' : node.type;
  const parentPath = located.parent ? located.parent.path : '';
  const nextPath = parentPath ? `${parentPath}.${label}` : label;
  rewritePaths(node, nextPath);
  return next;
}

export function updateSchemaRule(schema, id, rule) {
  const next = cloneSchema(schema);
  const located = locateNode(next, id);
  if (!located) return next;
  located.node.rule = rule ? { ...rule } : null;
  return next;
}

export function removeSchemaField(schema, id) {
  const next = cloneSchema(schema);
  if (!next || next.id === id) return { schema: next, removedIds: [] };
  const located = locateNode(next, id);
  if (!located || !located.parent) return { schema: next, removedIds: [] };
  const removedIds = collectIds(located.node);
  located.parent.children.splice(located.index, 1);
  return { schema: next, removedIds };
}

export function insertSchemaSpecs(schema, parentId, specs) {
  const next = cloneSchema(schema);
  const located = locateNode(next, parentId);
  if (!located) return next;
  const parent = located.node;
  parent.children = parent.children || [];
  const role = roleOf(next);
  (specs || []).forEach((spec) => {
    const label = String(spec?.label || '').trim();
    if (!label) return;
    const name = uniqueName(parent.children, label);
    const node = blankNode(name, `${parent.path}.${name}`, role, spec.isLoop ? 'segment' : 'field');
    applySpec(node, spec);
    node.name = name;
    parent.children.push(node);
  });
  return next;
}

export function insertSchemaChild(schema, parentId, kind) {
  const next = cloneSchema(schema);
  const located = locateNode(next, parentId);
  if (!located) return next;
  const parent = located.node;
  parent.children = parent.children || [];
  const base = kind === 'segment' ? 'NewSegment' : 'NewField';
  const name = uniqueName(parent.children, base);
  const role = roleOf(next);
  const node = blankNode(name, `${parent.path}.${name}`, role, kind);
  parent.children.push(node);
  return next;
}

export function pasteSchemaNode(schema, targetId, clipboard, position) {
  const next = cloneSchema(schema);
  const located = locateNode(next, targetId);
  if (!located || !clipboard) return next;
  const role = roleOf(next);
  const taken = new Set(collectIds(next));
  if (position === 'inside') {
    const parent = located.node;
    parent.children = parent.children || [];
    const copy = preparePaste(clipboard, parent, role, taken);
    parent.children.push(copy);
    return next;
  }
  if (!located.parent || (position !== 'before' && position !== 'after')) return next;
  const copy = preparePaste(clipboard, located.parent, role, taken);
  const index = position === 'before' ? located.index : located.index + 1;
  located.parent.children.splice(index, 0, copy);
  return next;
}

function preparePaste(clipboard, parent, role, taken) {
  const siblings = parent.children || [];
  const copy = cloneSchema(clipboard);
  copy.name = uniqueName(siblings, copy.name || 'Field');
  stampCopy(copy, `${parent.path}.${copy.name}`, role, taken);
  return copy;
}

function stampCopy(node, path, role, taken) {
  node.path = path;
  let id = `${role}:${path}`;
  let suffix = 2;
  while (taken.has(id)) {
    id = `${role}:${path}#${suffix}`;
    suffix += 1;
  }
  taken.add(id);
  node.id = id;
  (node.children || []).forEach((child) => {
    stampCopy(child, `${path}.${child.name || 'Field'}`, role, taken);
  });
}

function rewritePaths(node, path) {
  node.path = path;
  (node.children || []).forEach((child) => {
    rewritePaths(child, `${path}.${child.name || 'Field'}`);
  });
}

function applySpec(node, spec) {
  node.displayName = String(spec.displayName || spec.label || '').trim();
  node.segmentName = String(spec.segment || '').trim();
  node.elementCode = String(spec.elementCode || '').trim();
  node.elementId = String(spec.elementId || '').trim();
  node.type = String(spec.dataType || 'string').trim() || 'string';
  node.required = isRequired(spec.required);
  node.repeating = Boolean(spec.isLoop);
  node.minOccurs = String(spec.minOccurs ?? '').trim();
  node.maxOccurs = String(spec.maxOccurs ?? '').trim();
  node.lengthMin = String(spec.lengthMin || '').trim();
  node.lengthMax = String(spec.lengthMax || '').trim();
  node.length = [node.lengthMin, node.lengthMax].filter(Boolean).join('-');
  node.example = String(spec.example || '').trim();
}

function blankNode(name, path, role, kind) {
  const segment = kind === 'segment';
  return {
    id: `${role}:${path}`,
    name,
    displayName: name,
    segment: name,
    segmentName: '',
    elementCode: segment ? '' : name,
    elementId: '',
    path,
    type: segment ? 'object' : 'string',
    children: [],
    repeating: segment,
    required: false,
    description: '',
    itemType: '',
    attribute: false,
    minOccurs: '1',
    maxOccurs: segment ? '' : '1',
    length: '',
    rule: null
  };
}

function uniqueName(siblings, base) {
  const names = new Set((siblings || []).map((item) => item.name));
  if (!names.has(base)) return base;
  let index = 2;
  while (names.has(`${base}${index}`)) index += 1;
  return `${base}${index}`;
}

function roleOf(schema) {
  const prefix = String(schema?.id || '').split(':')[0];
  return prefix === 'output' ? 'output' : 'input';
}

function isRequired(value) {
  const token = String(value || '').trim().toLowerCase();
  return ['m', 'y', 'yes', 'true', '1', 'required', 'mandatory'].includes(token);
}

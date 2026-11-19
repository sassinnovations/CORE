export function indexSchema(schema) {
  const map = new Map();
  const walk = (node) => {
    if (!node) return;
    if (node.id) map.set(node.id, node);
    (node.children || []).forEach(walk);
  };
  walk(schema);
  return map;
}

export function findNode(schema, id) {
  if (!schema || !id) return null;
  return indexSchema(schema).get(id) || null;
}

export function typeWarning(source, target) {
  if (!source || !target) return null;
  if (!source.type || !target.type) return null;
  if (source.type === 'unknown' || target.type === 'unknown') return null;
  if (source.type === target.type) return null;
  return `Type difference: ${source.type} mapped to ${target.type}.`;
}

export function createMapping({ source, target, existing }) {
  if (!source || !target) {
    return { ok: false, error: 'Select a source field and a target field.' };
  }
  const mappings = existing || [];
  if (mappings.some((item) => item.sourceFieldId === source.id && item.targetFieldId === target.id)) {
    return { ok: false, error: 'These fields are already mapped.' };
  }
  if (mappings.some((item) => item.targetFieldId === target.id)) {
    return { ok: false, error: 'This target field already has a mapping. Remove it before mapping a different source.' };
  }
  return {
    ok: true,
    mapping: {
      id: `mapping-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      sourceFieldId: source.id,
      sourcePath: source.path,
      sourceName: source.name,
      sourceType: source.type || 'unknown',
      targetFieldId: target.id,
      targetPath: target.path,
      targetName: target.name,
      targetType: target.type || 'unknown',
      transformation: null,
      invalid: false,
      invalidReason: null,
      warning: typeWarning(source, target)
    }
  };
}

export function reconcileMappings(mappings, sourceSchema, targetSchema) {
  const sources = indexSchema(sourceSchema);
  const targets = indexSchema(targetSchema);
  return (mappings || []).map((mapping) => {
    const source = sources.get(mapping.sourceFieldId);
    const target = targets.get(mapping.targetFieldId);
    if (source && target) {
      return {
        ...mapping,
        sourcePath: source.path,
        sourceName: source.name,
        sourceType: source.type,
        targetPath: target.path,
        targetName: target.name,
        targetType: target.type,
        invalid: false,
        invalidReason: null,
        warning: typeWarning(source, target)
      };
    }
    const reasons = [];
    if (!source) reasons.push('Source field is not in the current input definition');
    if (!target) reasons.push('Target field is not in the current output definition');
    return {
      ...mapping,
      invalid: true,
      invalidReason: `${reasons.join('. ')}.`,
      warning: null
    };
  });
}

export function newlyInvalidCount(before, after) {
  const already = new Set((before || []).filter((item) => item.invalid).map((item) => item.id));
  return (after || []).filter((item) => item.invalid && !already.has(item.id)).length;
}

export function editorBinding(session) {
  return {
    sourceSchema: session?.inputDefinition?.schema || null,
    targetSchema: session?.outputDefinition?.schema || null
  };
}

export function branchMatches(node, query) {
  if (!query) return true;
  const needle = String(query).toLowerCase();
  const self = `${node.name || ''} ${node.path || ''} ${node.type || ''}`.toLowerCase().includes(needle);
  if (self) return true;
  return (node.children || []).some((child) => branchMatches(child, query));
}

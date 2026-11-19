import { parseDefinitionBuffer, parseDefinitionText } from './schemaParserService';

/**
 * Integration point for the default schema.
 *
 * Call loadDefaultSchema(source, { role, direction, fileName }) when the file
 * or API payload is available. role is required and must be 'source', 'target',
 * or 'reference'. This function only returns a descriptor. It does not attach
 * the schema to the left or right tree.
 *
 * Wire the descriptor in through the mapping store:
 *   store.receiveDefaultSchema(descriptor)
 * That keeps it separate from the uploaded input and output definitions.
 *
 * Bind it to a side only when the business rule is known:
 *   store.bindLoadedDefaultSchema()
 * Binding is allowed only for role 'source' (left / input) or 'target'
 * (right / output). Role 'reference' stays available and is not placed on
 * either side.
 */
export async function loadDefaultSchema(source, options = {}) {
  const role = options.role;
  const direction = options.direction || 'input-to-output';
  if (!['source', 'target', 'reference'].includes(role)) {
    throw new Error('A default schema role is required: source, target, or reference. The schema is not assigned to the left or right side automatically.');
  }
  if (!['input-to-output', 'output-to-input'].includes(direction)) {
    throw new Error('Mapping direction must be input-to-output or output-to-input.');
  }
  if (source == null) throw new Error('No default schema was provided.');

  const parsed = await parseProvidedSource(source, options.fileName || source.name || 'default-schema');
  return {
    schema: parsed.schema,
    status: 'ready',
    role,
    direction,
    fileName: options.fileName || source.name || parsed.fileName || '',
    warnings: parsed.warnings || [],
    bound: false
  };
}

export function describeDefaultSchema(defaultSchema) {
  if (!defaultSchema || defaultSchema.status === 'not_provided' || !defaultSchema.schema) {
    return {
      label: 'Not provided',
      detail: 'The editor uses the uploaded input and output definitions. A later default schema stays separate until its source, target, or reference role is supplied.'
    };
  }
  let placement = 'not bound to either side';
  if (defaultSchema.role === 'reference') placement = 'reference only, not bound to either side';
  else if (defaultSchema.bound) placement = `bound to the ${defaultSchema.role} side`;
  else placement = `${defaultSchema.role} role, not bound yet`;
  return {
    label: defaultSchema.fileName || 'Loaded',
    detail: `${placement}. Direction: ${defaultSchema.direction || 'input-to-output'}.`
  };
}

async function parseProvidedSource(source, fileName) {
  if (typeof source === 'string') {
    return parseDefinitionText({ text: source, fileName, role: 'default' });
  }
  if (source instanceof ArrayBuffer) {
    return parseDefinitionBuffer({ buffer: source, fileName, role: 'default' });
  }
  if (typeof Blob !== 'undefined' && source instanceof Blob) {
    const buffer = await source.arrayBuffer();
    return parseDefinitionBuffer({ buffer, fileName: source.name || fileName, role: 'default' });
  }
  if (source && source.byteLength != null && typeof source.byteLength === 'number' && typeof TextDecoder !== 'undefined') {
    return parseDefinitionBuffer({ buffer: source, fileName, role: 'default' });
  }
  throw new Error('The default schema source is not a file, text document, or buffer.');
}

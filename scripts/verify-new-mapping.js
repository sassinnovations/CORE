const fs = require('fs');
const path = require('path');
const { transformSync } = require('@babel/core');

const root = path.resolve(__dirname, '..');
const outDir = path.join(__dirname, '.verify-out');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const plugin = require.resolve('@babel/plugin-transform-modules-commonjs');
['schemaParserService.js', 'mappingService.js', 'sessionState.js', 'mappingPersistenceService.js', 'defaultSchemaAdapter.js'].forEach((file) => {
  const source = fs.readFileSync(path.join(root, 'src/services/mapping', file), 'utf8');
  const transformed = transformSync(source, {
    filename: file,
    babelrc: false,
    configFile: false,
    plugins: [plugin]
  });
  fs.writeFileSync(path.join(outDir, file), transformed.code);
});

const parser = require(path.join(outDir, 'schemaParserService.js'));
const mapping = require(path.join(outDir, 'mappingService.js'));
const session = require(path.join(outDir, 'sessionState.js'));
const persistence = require(path.join(outDir, 'mappingPersistenceService.js'));
const adapter = require(path.join(outDir, 'defaultSchemaAdapter.js'));
const XLSX = require('xlsx');

const failures = [];
function check(condition, message) {
  if (!condition) failures.push(message);
}

function textResult(text, fileName, role) {
  return parser.parseDefinitionText({ text, fileName, role });
}

function definition(parsed, name) {
  return session.definitionFromParse({ name, size: 20 }, parsed);
}

function idsOf(schema) {
  const ids = [];
  const walk = (node) => {
    ids.push(node.id);
    (node.children || []).forEach(walk);
  };
  walk(schema);
  return ids;
}

function findByName(schema, name) {
  let found = null;
  const walk = (node) => {
    if (node.name === name) found = node;
    (node.children || []).forEach(walk);
  };
  walk(schema);
  return found;
}

const nested = textResult(JSON.stringify({
  OrderNumber: '100',
  Customer: { CustomerId: 'C1' },
  Lines: [{ Sku: 'A', Qty: 1 }, { Sku: 'B', Qty: 2 }]
}), 'purchase.json', 'input');
check(nested.schema.name === 'purchase', 'JSON root uses the file name');
check(findByName(nested.schema, 'OrderNumber').type === 'string', 'JSON preserves a string field');
check(findByName(nested.schema, 'Customer').type === 'object', 'JSON preserves nested objects');
check(findByName(nested.schema, 'CustomerId').path === 'purchase.Customer.CustomerId', 'JSON preserves nested paths');
check(findByName(nested.schema, 'Lines').type === 'array' && findByName(nested.schema, 'Lines').repeating, 'JSON repeating groups stay arrays');
check(nested.schema.id.startsWith('input:'), 'Input schema ids are stamped for the input side');

let threw = false;
try { textResult('{', 'broken.json', 'input'); } catch (error) { threw = /valid JSON/.test(error.message); }
check(threw, 'Malformed JSON does not invent fields');

threw = false;
try { textResult('   ', 'empty.json', 'input'); } catch (error) { threw = /empty/i.test(error.message); }
check(threw, 'Empty files are rejected');

const csv = textResult([
  'Field Name,Path,Data Type,Repeating',
  'Order Number,Order.OrderNumber,string,',
  'Customer,Order.Customer,object,',
  'Customer Id,Order.Customer.CustomerId,string,',
  'Line,Order.Lines,array,yes',
  'SKU,Order.Lines.SKU,string,'
].join('\n'), 'order.csv', 'output');
check(csv.schema.id.startsWith('output:'), 'Output schema ids are stamped for the output side');
check(findByName(csv.schema, 'Order Number'), 'CSV keeps the original field name');
check(findByName(csv.schema, 'Customer Id').path === 'Order.Customer.CustomerId', 'CSV paths build the hierarchy');
check(findByName(csv.schema, 'Line').repeating, 'CSV repeating flags are preserved');

threw = false;
try {
  textResult('Product,Price,Qty\nA,10,1\n', 'data.csv', 'input');
} catch (error) {
  threw = /recognized definition layout/.test(error.message) && /Product/.test(error.message);
}
check(threw, 'A flat data table is rejected instead of being treated as fields');

const xml = textResult(`<Order><OrderNumber>1</OrderNumber><Customer><CustomerId>C1</CustomerId></Customer><Line><Sku>A</Sku></Line><Line><Sku>B</Sku></Line></Order>`, 'order.xml', 'input');
check(findByName(xml.schema, 'Line').type === 'array', 'Repeated XML elements are arrays');
check(findByName(xml.schema, 'Sku').type !== 'array', 'A field inside a repeating XML element stays a single field');

threw = false;
try {
  textResult('<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"><xs:element name="Order"/></xs:schema>', 'order.xsd.xml', 'input');
} catch (error) {
  threw = /XSD/.test(error.message);
}
check(threw, 'XSD files are rejected instead of being guessed');

function workbook(sheets) {
  const book = XLSX.utils.book_new();
  Object.entries(sheets).forEach(([name, rows]) => {
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(rows), name);
  });
  return XLSX.write(book, { type: 'array', bookType: 'xlsx' });
}

const excel = parser.parseDefinitionBuffer({
  buffer: workbook({
    Cover: [['Notes'], ['Do not import']],
    Fields: [
      ['Field Name', 'Path', 'Data Type'],
      ['Order Number', 'Order.OrderNumber', 'string'],
      ['Customer Id', 'Order.Customer.CustomerId', 'AN']
    ]
  }),
  fileName: 'definition.xlsx',
  role: 'input'
});
check(findByName(excel.schema, 'Customer Id').type === 'AN', 'Excel keeps a custom data type');
check(excel.warnings.some((warning) => warning.includes('Cover')), 'Unrelated worksheets are reported');

threw = false;
try {
  parser.parseDefinitionBuffer({
    buffer: workbook({
      Sales: [['Product', 'Price'], ['A', 1]],
      People: [['Customer', 'City'], ['Ann', 'Austin']]
    }),
    fileName: 'ambiguous.xlsx',
    role: 'output'
  });
} catch (error) {
  threw = /clear definition layout/.test(error.message) && /Sales/.test(error.message) && /People/.test(error.message);
}
check(threw, 'Ambiguous workbooks name the sheets instead of inventing a schema');

const joined = parser.parseDefinitionBuffer({
  buffer: workbook({
    Segments: [['Segment', 'Description'], ['ST', 'Header'], ['BEG', 'Beginning']],
    Elements: [['Segment', 'Element', 'Data Type'], ['ST', 'ST01', 'string'], ['BEG', 'BEG02', 'date'], ['BEG', 'BEG03', 'string']]
  }),
  fileName: 'edi.xlsx',
  role: 'output'
});
check(findByName(joined.schema, 'ST01').path.endsWith('ST.ST01'), 'Related worksheets join parent and child fields');
check(findByName(joined.schema, 'BEG').children.length === 2, 'Joined child fields stay under their parent');

const inputParsed = textResult(JSON.stringify({ OrderNumber: '1', Customer: { CustomerId: 'C1' } }), 'input.json', 'input');
const outputParsed = textResult(JSON.stringify({ InvoiceNumber: '9', Buyer: { BuyerId: 'B1' } }), 'output.json', 'output');
let state = session.emptySession();
state = session.applyParsedDefinition(state, 'output', definition(outputParsed, 'output.json'));
state = session.applyParsedDefinition(state, 'input', definition(inputParsed, 'input.json'));
const bound = session.editorSchemas(state);
check(bound.sourceSchema.id.startsWith('input:') && bound.targetSchema.id.startsWith('output:'), 'Editor binding follows definition role, not upload order');
check(bound.sourceSchema.name === 'input' && bound.targetSchema.name === 'output', 'Output uploaded first still stays on the target side');

const sourceNode = findByName(bound.sourceSchema, 'OrderNumber');
const targetNode = findByName(bound.targetSchema, 'InvoiceNumber');
const created = mapping.createMapping({ source: sourceNode, target: targetNode, existing: [] });
check(created.ok, 'A source field can be mapped to a target field');
state.mappings = [created.mapping];
const duplicate = mapping.createMapping({ source: sourceNode, target: targetNode, existing: state.mappings });
check(!duplicate.ok, 'Duplicate relationships are rejected');

const replacement = textResult(JSON.stringify({ DocumentId: 'X' }), 'replacement.json', 'input');
const replaced = session.applyParsedDefinition(state, 'input', definition(replacement, 'replacement.json'));
check(replaced.outputDefinition.schema.name === 'output', 'Replacing the input definition keeps the output schema');
check(replaced.mappings.length === 1 && replaced.mappings[0].invalid, 'Mappings that lose a source field are marked invalid');
check(/input definition/.test(replaced.mappings[0].invalidReason), 'Invalid mappings explain which side changed');

const withDefault = session.attachDefaultSchema(replaced, {
  role: 'reference',
  direction: 'input-to-output',
  fileName: 'later.json',
  schema: { id: 'default:Later', name: 'Later', path: 'Later', type: 'object', children: [{ id: 'default:Later.A', name: 'A', path: 'Later.A', type: 'string', children: [] }] },
  warnings: []
});
const stillBound = session.editorSchemas(withDefault);
check(stillBound.sourceSchema.name === 'replacement' && stillBound.targetSchema.name === 'output', 'A default schema does not move either side');
check(withDefault.defaultSchema.bound === false && withDefault.defaultSchema.role === 'reference', 'The default schema stays unbound');

const storage = memoryStorage();
const record = {
  id: 'mapcfg-test',
  name: 'Order to invoice',
  savedAt: new Date().toISOString(),
  inputDefinition: replaced.inputDefinition,
  outputDefinition: replaced.outputDefinition,
  mappings: replaced.mappings,
  defaultSchema: withDefault.defaultSchema
};

async function runAsyncChecks() {
  let adapterThrew = false;
  try {
    await adapter.loadDefaultSchema('{"A":1}', {});
  } catch (error) {
    adapterThrew = /role is required/.test(error.message);
  }
  check(adapterThrew, 'The default schema adapter requires an explicit role');

  const descriptor = await adapter.loadDefaultSchema('{"A":1}', { role: 'reference', fileName: 'default.json' });
  check(descriptor.bound === false && descriptor.role === 'reference', 'Loading a default schema does not bind it');
  check(descriptor.schema.id.startsWith('default:'), 'Default schema ids use their own prefix');

  const saved = await persistence.saveMappingRecord(record, { storage, forceClient: true, saveUrl: 'http://127.0.0.1:9/save' });
  check(saved.ok && saved.mode === 'client', 'Client save succeeds without calling a server');
  check(persistence.listSavedMappings(storage).length === 1, 'Saved mappings can be reopened from the library');
  check(persistence.transactionFromFileNames('amazon_204_inbound_204_x12_to_json_20261028.json') === '204', 'A transaction code is read from the definition file name');
  check(persistence.describeSavedMapping({ partnerName: 'Amazon', transactionCode: '996', name: 'Amazon 996' }).transaction === '996', 'A saved mapping keeps the transaction entered for that partner');

  const failed = await persistence.saveMappingRecord(record, { storage, saveUrl: 'http://127.0.0.1:9/save' });
  check(!failed.ok && failed.mode === 'remote', 'A failed server save is reported as a failure');
  check(persistence.listSavedMappings(storage).length === 1, 'A failed server save does not pretend a new copy was written');

  const deleted = await persistence.deleteSavedMapping(record.id, storage);
  check(deleted.ok && persistence.listSavedMappings(storage).length === 0, 'A saved mapping can be deleted');

  const oneSide = await persistence.saveMappingRecord({
    ...record,
    id: 'mapcfg-one',
    outputDefinition: { schema: null, status: 'empty' }
  }, { storage: memoryStorage(), forceClient: true });
  check(oneSide.ok, 'A mapping with only one definition can be saved');
}

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key)
  };
}

function finish() {
  if (failures.length) {
    console.error(failures.map((failure) => `- ${failure}`).join('\n'));
    process.exit(1);
  }
  console.log('New mapping verification passed');
  fs.rmSync(outDir, { recursive: true, force: true });
}

runAsyncChecks().then(finish).catch((error) => {
  failures.push(error && error.stack ? error.stack : String(error));
  finish();
});

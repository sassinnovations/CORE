const fs = require('fs');
const path = require('path');
const { transformSync } = require('@babel/core');

const root = path.resolve(__dirname, '..');
const outDir = path.join(__dirname, '.verify-out');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const plugin = require.resolve('@babel/plugin-transform-modules-commonjs');
['schemaParserService.js', 'mappingService.js', 'sessionState.js', 'mappingPersistenceService.js', 'defaultSchemaAdapter.js', 'schemaEditService.js'].forEach((file) => {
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
const schemaEdit = require(path.join(outDir, 'schemaEditService.js'));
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

function bufferOf(text) {
  return Buffer.from(text, 'utf8');
}
function isaLine() {
  const widths = [2, 10, 2, 10, 2, 15, 2, 15, 6, 4, 1, 5, 9, 1, 1, 1];
  const values = ['00', '', '00', '', 'ZZ', 'SENDER', 'ZZ', 'RECEIVER', '210301', '1200', 'U', '00401', '000000001', '0', 'P', '>'];
  const elements = values.map((value, index) => value.padEnd(widths[index], ' '));
  return `ISA*${elements.join('*')}~`;
}
const x12 = parser.parseDefinitionBuffer({
  buffer: bufferOf([
    isaLine(),
    'GS*PO*SENDER*RECEIVER*20210301*1200*1*X*004010~',
    'ST*850*0001~',
    'BEG*00*SA*PO123**20210301~',
    'PO1*1*10*EA*12.5**VP*SKU123~',
    'PO1*2*4*EA*9**VP*SKU9~',
    'SE*6*0001~',
    'GE*1*1~',
    'IEA*1*000000001~'
  ].join('')),
  fileName: 'order.edi',
  role: 'input'
});
check(x12.format === 'X12', 'An .edi X12 file is accepted');
check(findByName(x12.schema, 'BEG01'), 'X12 elements stay addressable');
check(findByName(x12.schema, 'BEG').path.includes('.ST.'), 'X12 transaction segments nest under ST');
check(findByName(x12.schema, 'PO1').repeating, 'Repeated X12 segments are repeating');
check(parser.SUPPORTED_EXTENSIONS.includes('edi') && parser.SUPPORTED_EXTENSIONS.includes('hl7') && parser.SUPPORTED_EXTENSIONS.includes('idoc'), 'Dropdown formats contribute their file extensions');

const edifact = textResult([
  "UNA:+.? '",
  "UNB+UNOC:3+SENDER+RECEIVER+210301:1200+1'",
  "UNH+1+ORDERS:D:96A:UN'",
  "BGM+220+PO123+9'",
  "UNT+4+1'",
  "UNZ+1+1'"
].join(''), 'orders.edi', 'output');
check(edifact.format === 'EDIFACT', 'An .edi EDIFACT file is accepted');
check(findByName(edifact.schema, 'BGM01'), 'EDIFACT elements stay addressable');
check(findByName(edifact.schema, 'BGM').path.includes('.UNH.'), 'EDIFACT messages nest under UNH');
check(findByName(edifact.schema, 'UNH02').children.length === 4, 'EDIFACT composites keep their components');

const hl7 = textResult([
  'MSH|^~\\&|SENDING|FACILITY|RECV|FAC|202103011200||ADT^A01|MSG1|P|2.5',
  'PID|1||12345^^^FAC^MR||DOE^JOHN',
  'PID|2||67890^^^FAC^MR||SMITH^ANN'
].join('\n'), 'admit.hl7', 'input');
check(hl7.format === 'HL7', 'HL7 files are accepted');
check(findByName(hl7.schema, 'PID').repeating, 'Repeated HL7 segments are repeating');
check(findByName(hl7.schema, 'PID-5.1'), 'HL7 components are fields');
check(findByName(hl7.schema, 'PID-3').type === 'object', 'HL7 composite fields stay grouped');

const idoc = textResult([
  'EDI_DC40  300000000000123',
  'E1EDK01   ORDERS',
  'E1EDP01   10',
  'E1EDP01   20'
].join('\n'), 'orders.idoc', 'output');
check(idoc.format === 'IDoc', 'IDoc files are accepted');
check(findByName(idoc.schema, 'E1EDK01'), 'IDoc segments become fields');
check(findByName(idoc.schema, 'E1EDP01').repeating, 'Repeated IDoc segments are repeating');

const flat = textResult('OrderNumber,Customer\n100,C1\n', 'orders.dat', 'input');
check(flat.format === 'Flat File', 'Flat files are accepted');
check(findByName(flat.schema, 'OrderNumber'), 'Flat file headers become fields');

threw = false;
try {
  parser.parseDefinitionBuffer({ buffer: bufferOf('hello'), fileName: 'notes.pdf', role: 'input' });
} catch (error) {
  threw = /\.pdf/.test(error.message);
}
check(threw, 'Unrelated file types are still rejected');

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

state.sourceFormat = 'XML';
state.targetFormat = 'XML';
state.docIdentifier = 'ShipmentOrder';
state.tmsScheme = '214';
const withDetails = session.applyParsedDefinition(state, 'input', definition(inputParsed, 'input.json'));
check(withDetails.sourceFormat === 'XML' && withDetails.targetFormat === 'XML' && withDetails.tmsScheme === '214', 'Uploading a definition leaves the source and target details unchanged');
const restoredDetails = session.hydrateSession(session.sessionPayload(withDetails));
check(restoredDetails.docIdentifier === 'ShipmentOrder' && restoredDetails.tmsScheme === '214', 'Source and target details are kept with the mapping');

const sampleSchema = {
  id: 'input:Order',
  name: 'Order',
  path: 'Order',
  type: 'object',
  children: [{
    id: 'input:Order.ISA',
    name: 'ISA',
    path: 'Order.ISA',
    type: 'object',
    children: [{ id: 'input:Order.ISA.ISA01', name: 'ISA01', path: 'Order.ISA.ISA01', type: 'string', children: [] }]
  }]
};
const editedField = schemaEdit.updateSchemaField(sampleSchema, 'input:Order.ISA.ISA01', {
  label: 'Sender', dataType: 'string', required: 'M', segment: 'ISA', elementCode: 'ISA01', elementId: '01', minOccurs: '1', maxOccurs: '1'
});
check(schemaEdit.locateNode(editedField, 'input:Order.ISA.ISA01').node.name === 'Sender', 'Editing a field keeps the field id');
check(schemaEdit.locateNode(editedField, 'input:Order.ISA.ISA01').node.required === true, 'A required value of M is stored on the field');
const fromDialog = schemaEdit.insertSchemaSpecs(sampleSchema, 'input:Order.ISA', [{
  label: 'CustomNode', displayName: 'Custom Node', segment: 'CustomNode', elementCode: 'L1101', elementId: '127',
  dataType: 'string', required: 'O', isLoop: true, minOccurs: '0', maxOccurs: '1', example: 'sample'
}]);
const added = schemaEdit.locateNode(fromDialog, 'input:Order.ISA').node.children.find((child) => child.name === 'CustomNode');
check(added && added.repeating && added.elementCode === 'L1101' && added.example === 'sample', 'Add Node stores the segment dialog values');
const withChild = schemaEdit.insertSchemaChild(sampleSchema, 'input:Order.ISA', 'field');
check(schemaEdit.locateNode(withChild, 'input:Order.ISA').node.children.some((child) => child.name === 'NewField'), 'Insert field adds a child on the selected node');
const removedField = schemaEdit.removeSchemaField(sampleSchema, 'input:Order.ISA.ISA01');
check(removedField.removedIds.includes('input:Order.ISA.ISA01') && !schemaEdit.locateNode(removedField.schema, 'input:Order.ISA.ISA01'), 'Delete removes the field from its parent');
const pasted = schemaEdit.pasteSchemaNode(sampleSchema, 'input:Order.ISA', sampleSchema.children[0].children[0], 'inside');
check(schemaEdit.locateNode(pasted, 'input:Order.ISA').node.children.length === 2, 'Paste inside adds the copied field');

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

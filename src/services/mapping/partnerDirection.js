const MATCH_FIELDS = ['PartnerName', 'partnerName', 'sender', 'receiver', 'Sender', 'Receiver', 'connection_Name', 'connectionName', 'partner_GSId'];
const DIRECTION_FIELDS = ['mapName', 'MapName', 'transactionType', 'TransactionType', 'messageType', 'MessageType'];

export const PROCESS_GROUPS = [
  { key: 'source', label: 'Source' },
  { key: 'manipulate', label: 'Manipulate' },
  { key: 'transformation', label: 'Transformation' },
  { key: 'endpoint', label: 'Endpoint' }
];

export function emptyPartnerContext() {
  return {
    groups: { source: [], manipulate: [], transformation: [], endpoint: [] },
    signals: [],
    needsChoice: false
  };
}

export function detectDirection(value) {
  const text = String(value || '').trim().toLowerCase();
  if (!text) return null;
  const compact = text.replace(/[\s_-]+/g, '');
  const hasOut = /(?:^|[^a-z0-9])out(?:[^a-z0-9]|$)/.test(text) || /out$/.test(compact);
  const hasIn = /(?:^|[^a-z0-9])in(?:[^a-z0-9]|$)/.test(text) || /in$/.test(compact);
  if (hasIn && hasOut) return null;
  if (hasOut) return 'out';
  if (hasIn) return 'in';
  return null;
}

export function requiredSideForDirection(direction) {
  if (direction === 'in') return 'output';
  if (direction === 'out') return 'input';
  return null;
}

export function partnerIdentity(partner) {
  if (!partner) return [];
  return [partner.PartnerName, partner.partnerName, partner.partner_GSId, partner.GSId]
    .map(normalize)
    .filter(Boolean);
}

export function recordMatchesPartner(record, partner) {
  const names = new Set(partnerIdentity(partner));
  if (!names.size || !record) return false;
  return MATCH_FIELDS.some((field) => names.has(normalize(record[field])));
}

export function slimPartner(partner) {
  if (!partner) return null;
  return {
    PartnerName: partner.PartnerName || partner.partnerName || '',
    partner_GSId: partner.partner_GSId || partner.GSId || '',
    email: partner.email || ''
  };
}

export function buildPartnerContext(partner, processes) {
  const source = matched(processes?.connections, partner);
  const manipulate = matched(processes?.dataHandling, partner);
  const transformation = matched(processes?.transformations, partner);
  const endpoint = matched(processes?.endpoints, partner);
  const groups = {
    source: source.map((record, index) => summarize(record, 'source', index)),
    manipulate: manipulate.map((record, index) => summarize(record, 'manipulate', index)),
    transformation: transformation.map((record, index) => summarize(record, 'transformation', index)),
    endpoint: endpoint.map((record, index) => summarize(record, 'endpoint', index))
  };
  const signals = [
    ...signalsFrom(source, 'source'),
    ...signalsFrom(manipulate, 'manipulate'),
    ...signalsFrom(transformation, 'transformation'),
    ...signalsFrom(endpoint, 'endpoint')
  ];
  return { groups, signals, needsChoice: false };
}

export function chooseRequirement(signals, selectedKey) {
  const list = signals || [];
  const transformationSignals = list.filter((signal) => signal.group === 'transformation');
  const pool = transformationSignals.length ? transformationSignals : list;
  if (selectedKey) {
    const selected = list.find((signal) => signal.key === selectedKey) || null;
    if (!selected) {
      return { direction: null, requiredSide: null, needsChoice: distinctDirections(pool).length > 1, selected: null };
    }
    return {
      direction: selected.direction,
      requiredSide: requiredSideForDirection(selected.direction),
      needsChoice: false,
      selected
    };
  }
  const directions = distinctDirections(pool);
  if (directions.length === 1) {
    return {
      direction: directions[0],
      requiredSide: requiredSideForDirection(directions[0]),
      needsChoice: false,
      selected: pool.length === 1 ? pool[0] : null
    };
  }
  if (directions.length > 1) {
    return { direction: null, requiredSide: null, needsChoice: true, selected: null };
  }
  return { direction: null, requiredSide: null, needsChoice: false, selected: null };
}

function signalsFrom(records, group) {
  const signals = [];
  records.forEach((record, index) => {
    DIRECTION_FIELDS.forEach((field) => {
      const value = record[field];
      const direction = detectDirection(value);
      if (!direction) return;
      signals.push({
        key: `${group}:${record.ruleId || index}:${field}:${value}`,
        group,
        direction,
        label: String(value).trim(),
        field,
        sender: record.sender || record.Sender || '',
        receiver: record.receiver || record.Receiver || '',
        ruleId: record.ruleId || ''
      });
    });
  });
  return signals;
}

function matched(records, partner) {
  return (Array.isArray(records) ? records : []).filter((record) => recordMatchesPartner(record, partner));
}

function summarize(record, group, index) {
  const title = record.mapName || record.transactionType || record.connection_Name || record.messageType || record.protocolType || 'Process';
  const detail = [record.sender || record.Sender, record.receiver || record.Receiver, record.messageType, record.protocolType, record.connection_Name]
    .filter(Boolean)
    .filter((value, position, all) => all.indexOf(value) === position)
    .join(' · ');
  return {
    key: `${group}:${record.ruleId || index}:${title}`,
    title: String(title),
    detail
  };
}

function distinctDirections(signals) {
  return [...new Set(signals.map((signal) => signal.direction))];
}

function normalize(value) {
  return String(value ?? '').trim().toLowerCase();
}

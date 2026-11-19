import axios from 'axios';

export async function fetchPartnerCatalog() {
  const userInfo = readUser();
  if (!userInfo) {
    throw new Error('Sign in again to load partners.');
  }
  const headers = { 'Content-Type': 'text/plain' };
  const org = organizationFilter(userInfo);
  const requests = [
    post(process.env.VUE_APP_PARTNER_SEARCH_URI, { ...emptyPartnerQuery(), ...org }, headers),
    post(process.env.VUE_APP_RECEIVE_RULE_SEARCH_URL, { ...emptyReceiveQuery(), ...org }, headers),
    post(process.env.VUE_APP_SPLIT_RULE_SEARCH_URL, { ...emptySplitQuery(), ...org }, headers),
    post(process.env.VUE_APP_ROUTE_RULE_SEARCH_URL, { ...emptyRouteQuery(), ...org }, headers),
    post(process.env.VUE_APP_SEND_RULE_SEARCH_URL, { ...emptySendQuery(), ...org }, headers)
  ];
  const settled = await Promise.allSettled(requests);
  const names = ['partners', 'connections', 'dataHandling', 'transformations', 'endpoints'];
  const warning = settled
    .map((result, index) => (result.status === 'rejected' ? names[index] : ''))
    .filter(Boolean);
  return {
    partners: asList(settled[0]),
    connections: asList(settled[1]),
    dataHandling: asList(settled[2]),
    transformations: asList(settled[3]),
    endpoints: asList(settled[4]),
    warning: warning.length ? `Some process details could not be loaded: ${warning.join(', ')}.` : ''
  };
}

function post(url, body, headers) {
  if (!url) return Promise.reject(new Error('Missing service address.'));
  return axios.post(url, JSON.stringify(body), { headers });
}

function asList(result) {
  if (!result || result.status !== 'fulfilled') return [];
  const data = result.value?.data;
  return Array.isArray(data) ? data : [];
}

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user_info') || 'null');
  } catch (error) {
    return null;
  }
}

function organizationFilter(userInfo) {
  if (userInfo.roleType === 'SuperAdmin') {
    return { organizationId: '', organizationName: '' };
  }
  return {
    organizationId: userInfo.organizationId || '',
    organizationName: userInfo.organizationName || ''
  };
}

function emptyPartnerQuery() {
  return {
    PartnerName: '',
    partner_GSId: '',
    address: '',
    phoneNumber: '',
    email: '',
    createdBy: '',
    modifiedBy: ''
  };
}

function emptyReceiveQuery() {
  return {
    connection_Name: '',
    filePattern: '',
    ProtocolType: '',
    URL: '',
    port: '',
    userName: '',
    password: '',
    inboundDirectory: '',
    outboundDirectory: '',
    ProtocolStatus: ''
  };
}

function emptySplitQuery() {
  return {
    Sender: '',
    Receiver: '',
    MessageType: '',
    TransactionType: '',
    SplitRequired: '',
    'preSplit process': '',
    'postSplit process': ''
  };
}

function emptyRouteQuery() {
  return {
    Sender: '',
    Receiver: '',
    MessageType: '',
    TransactionType: '',
    MapName: '',
    'preRoute process': '',
    'postRoute process': ''
  };
}

function emptySendQuery() {
  return {
    Sender: '',
    Receiver: '',
    MessageType: '',
    TransactionType: '',
    SendChannelName: '',
    '80BitRequired': '',
    BatchOutputFilesRequired: '',
    'preSend process': '',
    'postSend process': '',
    outputFileNamePattern: '',
    connection_Name: ''
  };
}

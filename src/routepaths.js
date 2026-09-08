// export const RECEIVE_PROCESS_PATH = '/processes/source';
// export const SPLIT_PROCESS_PATH = '/processes/manipulate';
// export const ROUTE_PROCESS_PATH = '/processes/translate';
// export const SEND_PROCESS_PATH = '/processes/destination';
// export const SHOW_DOCUMENTS_PATH = '/documents/showDocuments';
// export const SUBMIT_FILE_PATH = '/documents/submitFile';
// export const LOGIN_PATH = '/login';
// export const FORGOT_PASSWORD_PATH = '/forgot-password';
// export const RESET_PASSWORD_PATH = '/reset-password';
// export const TRANSACTION_REPORT_PATH = '/reports/transactionReport';
// export const CUSTOMER_REPORT_PATH = '/reports/customerReport';
// export const REGISTER_USER_PATH = '/users';
// export const PARTNERS_PATH = '/partners';
// export const INCIDENTS_PATH = '/incidents';
// export const PROFILE_PATH = '/profile'
// export const ROLES_PATH = '/users/roles'

export const RECEIVE_PROCESS_PATH = '/partnerProcessHub/connections';
export const SPLIT_PROCESS_PATH = '/partnerProcessHub/dataHandling';
export const ROUTE_PROCESS_PATH = '/partnerProcessHub/transformations';
export const SEND_PROCESS_PATH = '/partnerProcessHub/endpoints';
export const SHOW_DOCUMENTS_PATH = '/documents';
export const SUBMIT_FILE_PATH = '/documents/submitFile';
export const LOGIN_PATH = '/login';
export const FORGOT_PASSWORD_PATH = '/forgot-password';
export const RESET_PASSWORD_PATH = '/reset-password';
export const TRANSACTION_REPORT_PATH = '/reports/transactionReport';
export const CUSTOMER_REPORT_PATH = '/reports/customerReport';
export const REGISTER_USER_PATH = '/users';
export const PARTNERS_PATH = '/partnerProcessHub/tradingPartners';
export const INCIDENTS_PATH = '/incidents';
export const PROFILE_PATH = '/profile'
export const partnerProcessTabs = [
  { title: "Trading Partners", route: "/partnerProcessHub/tradingPartners" },
  { title: "Connections", route: "/partnerProcessHub/connections" },
  { title: "Data Handling", route: "/partnerProcessHub/dataHandling" },
  { title: "Transformations", route: "/partnerProcessHub/transformations" },
  { title: "Endpoints", route: "/partnerProcessHub/endpoints" },
];

export const documentTabs = [
  { title: "Documents", route: "/documents" },
];

export const reportTabs = [
  { title: "Transaction Report", route: "/reports/transactionReport" },
  { title: "Customer Report", route: "/reports/customerReport" },
];

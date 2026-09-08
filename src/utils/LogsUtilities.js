export const logEvent = (eventType, message,data) => {
  const timestamp = new Date().toISOString();
const userInfo = JSON.parse(localStorage.getItem('user_info'));

  const user = userInfo.username || "Anonymous";

  const log = {
    user,
    eventType,
    message,
    data, 
    timestamp,
  };

  console.log("Navigation Log:", log);
};
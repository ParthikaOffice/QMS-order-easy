
const OTP_EXPIRES_TIME = 3_600_000; // 1 HOURS
export const OTP_HASH_NAME = "PS1";
export const getExpireTime = () => {
    return new Date(Date.now() + OTP_EXPIRES_TIME);
  };
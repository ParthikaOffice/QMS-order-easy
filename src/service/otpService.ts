import crypto from 'crypto';

class otpService {

    public static generateOTP() {
        const otp = crypto.randomInt(100000, 999999);
        return otp;
    }
    public static verifyotp(hashedString: string, data: string){
        const [hash, expires] = hashedString.split('|');
        if(!hash || !expires){
            return false;
        }
        const dataWithExipry = `${data}|${expires}`;
        const newHash = crypto
        .createHmac('sha256', process.env.HASH_SECRET as string)
        .update(dataWithExipry)
        .digest("hex");

        if(newHash !== hash){
            return false; // hash does not match
        }
        if(new Date() > new Date(expires)){
            return false; // expired otp
        }

        return true; // otp is valid and not expired


        }
}

export default otpService;


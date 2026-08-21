import { v2 as cloudinary } from "cloudinary";

export class CloudinaryService{
    async uploadRequst(params : Record<string, string>){
      const { timeStamp, upload_preset } = params;

        //code to upload image to cloudinary
        const signature =  cloudinary.utils.api_sign_request(
          { timestamp: timeStamp, upload_preset },
          process.env.CLOUDINARY_API_SECRET as string);
        return signature;
    }

}
const cloudinaryService = new CloudinaryService();
export default cloudinaryService;
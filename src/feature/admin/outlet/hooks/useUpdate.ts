import { getSignature, uploadToCloudinary } from "@/lib/utils/cloudinary";
import { client } from "@/rpc";
import { menuItemSchema } from "@/zodSchema/menuSchema";
import { outletSchema } from "@/zodSchema/outletSchema";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";

const api = client.api.main.admin.menu[":menuId"].$put;

export const useUpdate = () => {
  return useMutation({
    mutationFn: async ({
      menuId,
      updateData,
    }: {
      menuId: string;
      updateData: z.infer<typeof menuItemSchema>;
    }) => {
      let imgUrl = updateData.image;
      if (updateData.image instanceof File) {
        const signature = await getSignature();
        if (updateData.image) {
          const file = await uploadToCloudinary({
            signature: signature.signature,
            timestamp: signature.timestamp,
            upload_preset: signature.upload_preset,
            source: signature.source,
            img: updateData.image,
          });

          imgUrl = file;
        }
      }
      
      if (imgUrl == null) {
        throw new Error("Image not Uploaded");
      }
      const parsedData = menuItemSchema.parse({...updateData, image:imgUrl});
      console.log(parsedData.image)
      const res = await api({
        param: { menuId },
        json: parsedData,
      });
      const data = res.json();
      return data; // Ensure the response is in JSON format
    },
  });
};

const api2 = client.api.main.admin.outlet[":outletId"].$put;

export const useUpdateOutlet = () => {
  return useMutation({
    mutationFn: async ({
      outletId,
      updateData,
    }: {
      outletId: string;
      updateData: z.infer<typeof outletSchema>;
    }) => {
      let imgUrl = updateData.image;
      if (updateData.image instanceof File) {
        const signature = await getSignature();
        if (updateData.image) {
          const file = await uploadToCloudinary({
            signature: signature.signature,
            timestamp: signature.timestamp,
            upload_preset: signature.upload_preset,
            source: signature.source,
            img: updateData.image,
          });

          imgUrl = file;
        }
      }
      if (imgUrl == null) {
        throw new Error("Image not Uploaded");
      }
      const res = await api2({
        param: { outletId },
        json: {
          franchiseId: updateData.franchiseId,
          name: updateData.name,
          image: imgUrl,
          description: updateData.description,
          phoneNumber: updateData.phoneNumber,
          openingTime: updateData.openingTime,
          closingTime: updateData.closingTime,
        },
      });
      const data = await res.json();
      return data;
    },
  });
};

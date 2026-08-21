"use client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { getSignature, uploadToCloudinary } from "@/lib/utils/cloudinary";
import { client } from "@/rpc";
import { menuItemSchema } from "@/zodSchema/menuSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
// import { useParams } from "next/navigation";//to get outlet id from params

const api = client.api.main.admin.menu.$post;

type ResponseType = InferResponseType<typeof api, 200>;
type RequestType = InferRequestType<typeof api>;
interface AddMenuItemButtonProps {
  outletId: string;
}
const AddMenuItemButton = ({ outletId }: AddMenuItemButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  queryClient.invalidateQueries({ queryKey: ["menu"] });
  const form = useForm<z.infer<typeof menuItemSchema>>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      name: "",
      image: "",
      description: "",
      price: 0,
      fakePrice: 0,
      outletId: outletId,
    },
  });
  const { mutate } = useMutation<ResponseType, Error, RequestType>({
    mutationFn: async ({ json }) => {
      let imgUrl = json.image;
      if (json.image instanceof File) {
        const signature = await getSignature();
        if (json.image) {
          const file = await uploadToCloudinary({
            signature: signature.signature,
            timestamp: signature.timestamp,
            upload_preset: signature.upload_preset,
            source: signature.source,
            img: json.image,
          });

          imgUrl = file;
        }
      }
      if (!imgUrl) throw new Error("Failed to Upload image");
      console.log(imgUrl)
      const res = await api({
        json: {
          name: json.name,
          image: imgUrl,
          description: json.description,
          fakePrice: json.fakePrice,
          price: json.price,
          outletId: json.outletId, //if this line not written then an invisible error occurs;
        },
      });
      if (!res.ok) {
        throw await res.json();
      }
      const data = await res.json();
      toast.success(data.message);
      setIsOpen(false);
      return data;
    },
  });

  function onSubmit(values: z.infer<typeof menuItemSchema>) {
    if (values.image) {
      mutate({ json: { ...values, image: values.image, outletId } });
    }
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      form.setValue("image", file);
    }
  };

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger
          className="hover:bg-transparent mt-4 mr-3 hover:size-lg"
          asChild
        >
          <Button
            className="right-0 bg-white/50 rounded-lg shadow-lg w-40 "
            variant="outline"
          >
            Add New Menu Item
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7]">
          <DialogHeader>
            <DialogTitle>Add New Item</DialogTitle>
            <DialogDescription className="text-lg text-gray-700">
              Enter Details Here to add new Item, Click submit when you&apos;re
              done.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        className="bg-transparent border-black"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="image"
                render={() => (
                  <FormItem>
                    <FormLabel>Image </FormLabel>
                    <FormControl>
                      <Input
                        id="picture"
                        type="file"
                        accept=".jpg, .png, .jpeg, .svg"
                        className="bg-transparent border-black"
                        onChange={(e) => {
                          handleImageChange(e);
                        }}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input
                        className="bg-transparent border-black"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fakePrice"
                render={({ field: { onChange, value, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Discounted Price</FormLabel>
                    <FormControl>
                      <Input
                        className="bg-transparent border-black"
                        type="number"
                        onChange={(e) => onChange(+e.target.value)}
                        value={value || ""}
                        {...rest}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                render={({ field: { onChange, value, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Orignal Price</FormLabel>
                    <FormControl>
                      <Input
                        className="bg-transparent border-black"
                        type="number"
                        onChange={(e) => onChange(+e.target.value)}
                        value={value || ""}
                        {...rest}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>Submit</Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddMenuItemButton;

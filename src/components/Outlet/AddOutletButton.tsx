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
import {
  Select,
  SelectContent,
  // SelectGroup,
  SelectItem,
  // SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "../ui/scroll-area";
import { Input } from "@/components/ui/input";
import { getSignature, uploadToCloudinary } from "@/lib/utils/cloudinary";
import { outletSchema } from "@/zodSchema/outletSchema";
import { zodResolver } from "@hookform/resolvers/zod";
  import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { client } from "@/rpc";
import { toast } from "sonner";
import { useState } from "react";
import { useParams } from "next/navigation";

const api = client.api.main.admin.outlet.$post;

type ResponseType = InferResponseType<typeof api, 200>;
type RequestType = InferRequestType<typeof api>;

const AddOutletButton = () => {
  const params = useParams();
  const [isOpen, setIsOpen] = useState(false);
  const [time, setTime] = useState<string>("05:00");
  const queryClient = useQueryClient();
  const franchiseId = Array.isArray(params.franchiseId) ? params.franchiseId[0] : params.franchiseId;
  const form = useForm<z.infer<typeof outletSchema>>({
    resolver: zodResolver(outletSchema),
    defaultValues: {
      name: "",
      description: "",
      image: "",
      phoneNumber: "",
      franchiseId: franchiseId,
      openingTime: time,
      closingTime: time,
    },
  });
  const { mutate } = useMutation<ResponseType, Error, RequestType>({
    mutationFn: async ({ json }) => {
      let imgUrl = "";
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

      const res = await api({
        json: {
          name: json.name,
          image: imgUrl,
          franchiseId: json.franchiseId,
          description: json.description,
          phoneNumber: json.phoneNumber,
          openingTime: json.openingTime,
          closingTime: json.closingTime,
        },
      });
      if (!res.ok) {
        throw await res.json();
      }
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ["outlets"] });
      toast.success(data.message);
      setIsOpen(false);
      return data;
    },
  });

  function onSubmit(values: z.infer<typeof outletSchema>) {
    const { image } = values;
    if (image) {
      mutate({ json: { ...values, image } });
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
      {/* <div className="grid w-full max-w-sm items-center gap-1.5">
        <Label htmlFor="picture">Picture</Label>
        <Input ref={imageRef} id="picture" type="file" />
      </div>
      <Button onClick={handleClick}>Test upload</Button> */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger
          className="hover:bg-transparent mt-4 mr-3 hover:size-lg"
          asChild
        >
          <Button
            className="absolute right-0 bg-white/50 rounded-lg shadow-lg w-40 "
            variant="outline"
          >
            Add New Court
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7]">
          <DialogHeader>
            <DialogTitle>Add New Court</DialogTitle>
            <DialogDescription className="text-lg text-gray-700">
              Enter Details Here to add new profile, Click submit when
              you&apos;re done.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-8 p"
            >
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
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Court Receptionist Number</FormLabel>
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
              <div className="flex space-x-4">
                <FormField
                  control={form.control}
                  name="openingTime"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Openiong Time</FormLabel>
                      <FormControl>
                        <Select
                          defaultValue={time}
                          onValueChange={(e) => {
                            setTime(e);
                            field.onChange(e); // Ensure you pass a string, not a Date object
                          }}
                        >
                          <SelectTrigger className="font-normal focus:ring-0 w-[120px] focus:ring-offset-0 bg-transparent border-black">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <ScrollArea className="h-[15rem]">
                              {Array.from({ length: 96 }).map((_, i) => {
                                const hour = Math.floor(i / 4)
                                  .toString()
                                  .padStart(2, "0");
                                const minute = ((i % 4) * 15)
                                  .toString()
                                  .padStart(2, "0");
                                return (
                                  <SelectItem
                                    key={i}
                                    value={`${hour}:${minute}`}
                                  >
                                    {hour}:{minute}
                                  </SelectItem>
                                );
                              })}
                            </ScrollArea>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="closingTime"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Closing Time</FormLabel>
                      <FormControl>
                        <Select
                          defaultValue={time}
                          onValueChange={(e) => {
                            setTime(e);
                            field.onChange(e); // Ensure you pass a string, not a Date object
                          }}
                        >
                          <SelectTrigger className="font-normal focus:ring-0 w-[120px] focus:ring-offset-0 bg-transparent border-black">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <ScrollArea className="h-[15rem]">
                              {Array.from({ length: 96 }).map((_, i) => {
                                const hour = Math.floor(i / 4)
                                  .toString()
                                  .padStart(2, "0");
                                const minute = ((i % 4) * 15)
                                  .toString()
                                  .padStart(2, "0");
                                return (
                                  <SelectItem
                                    key={i}
                                    value={`${hour}:${minute}`}
                                  >
                                    {hour}:{minute}
                                  </SelectItem>
                                );
                              })}
                            </ScrollArea>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={form.formState.isSubmitting}>Submit</Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddOutletButton;

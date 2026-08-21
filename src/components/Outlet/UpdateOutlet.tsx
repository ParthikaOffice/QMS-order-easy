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
import {
    Select,
    SelectContent,
    // SelectGroup,
    SelectItem,
    // SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { outletSchema } from "@/zodSchema/outletSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";

import { useUpdateOutlet } from "@/feature/admin/outlet/hooks/useUpdate";
import { useState } from "react";
import { toast } from "sonner";

const Update = ({
  outletId,
  outlet,
}: {
  outletId: string;
  outlet: z.infer<typeof outletSchema>;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const updateMutation = useUpdateOutlet();
  const queryClient = useQueryClient();
  const [time, setTime] = useState<string>("05:30");
  const [time2, setTime2] = useState<string>("05:30");
  const form = useForm<z.infer<typeof outletSchema>>({
    resolver: zodResolver(outletSchema),
    defaultValues: {
      name: outlet.name || "",
      description: outlet.description || "",
      image: outlet.image || "",
      phoneNumber: outlet.phoneNumber || "",
      franchiseId: outlet.franchiseId,
      openingTime: outlet.openingTime || "",
      closingTime: outlet.closingTime || "",
    },
  });

  const handleUpdate = async ({
    outletId,
    data,
  }: {
    outletId: string;
    data: z.infer<typeof outletSchema>;
  }) => {
    updateMutation.mutate(
      {
        outletId: outletId,
        updateData: {
          name: data.name,
          image: data.image,
          description: data.description,
          phoneNumber: data.phoneNumber,
          franchiseId: data.franchiseId,
          openingTime: data.openingTime,
          closingTime: data.closingTime,
        },
      },
      {
        onSuccess: (data) => {
          toast.success(data.message);
          queryClient.invalidateQueries({ queryKey: ["outlets"] });
          setIsOpen(false);
        },

        onError: (error) => {
          toast.message(`Failed to delete item.${error}`);
        },
      }
    );
  };

  function onSubmit(values: z.infer<typeof outletSchema>) {
    const { image } = values;
    if (image) {
      handleUpdate({ outletId: outletId, data: { ...values, image } });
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
            className=" bg-white/50 rounded-lg shadow-lg w-auto "
            variant="outline"
          >
            Update
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7]  ">
          <DialogHeader>
            <DialogTitle>Update Court</DialogTitle>
            <DialogDescription className="text-lg text-gray-700">
              Enter Details Here to add update profile, Click submit when
              you&apos;re done.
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
                        placeholder={outlet.name}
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
                        placeholder={outlet.description}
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
                    <FormLabel>Court Admin&apos;s Number</FormLabel>
                    <FormControl>
                      <Input
                        className="bg-transparent border-black"
                        placeholder={outlet.phoneNumber}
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
                          defaultValue={outlet.openingTime || time}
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
                          defaultValue={outlet.closingTime || time2}
                          onValueChange={(e) => {
                            setTime2(e);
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

export default Update;

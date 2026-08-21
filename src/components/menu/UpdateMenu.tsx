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
import { useUpdate } from "@/feature/admin/outlet/hooks/useUpdate";
import { menuItemSchema } from "@/zodSchema/menuSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
// import { useParams } from "next/navigation";//to get outlet id from params

const UpdateMenu = ({
  menuId,
  data,
}: {
  menuId: string;
  data: z.infer<typeof menuItemSchema>;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const updateMutation = useUpdate();
  const queryClient = useQueryClient();
  console.log({data})

  const handleUpdate = async ({
    menuId,
    data,
  }: {
    menuId: string;
    data: z.infer<typeof menuItemSchema>;
  }) => {
    updateMutation.mutate(
      {
        menuId: menuId,
        updateData: {
          name: data.name,
          image: data.image,
          description: data.description,
          price: data.price,
          fakePrice: data.fakePrice,
          outletId: data.outletId, //if this line not written then an invisible error occurs;
        },
      },
      {
        onSuccess: (res) => {
          toast.success(res.message);
          queryClient.invalidateQueries({ queryKey: ["menu", data.outletId] });
          setIsOpen(false);
        },

        onError: (error) => {
          toast.error(error.message);
        },
      }
    );
  };

  function onSubmit(values: z.infer<typeof menuItemSchema>) {
    if (values.image) {
      handleUpdate({
        menuId: menuId,
        data: { ...values, image: values.image },
      });
    }
  }
  const form = useForm<z.infer<typeof menuItemSchema>>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      name: data.name,
      image: data.image,
      price: data.price,
      description: data.description,
      fakePrice: data.fakePrice,
      outletId: data.outletId,
    },
  });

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
            className=" bg-white/50 rounded-lg shadow-lg "
            variant="outline"
          >
            Update
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7]  ">
          <DialogHeader>
            <DialogTitle>Update Item</DialogTitle>
            <DialogDescription className="text-lg text-gray-700">
              Enter Details Here to update Item, Click submit when you&apos;re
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

export default UpdateMenu;

"use client";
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
import { client } from "@/rpc";
import { franchiseSchema } from "@/zodSchema/franchiseSchema.";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "../ui/button";

const api = client.api.main.admin.franchise.$post;

type ResponseType = InferResponseType<typeof api, 200>;
type RequestType = InferRequestType<typeof api>;

const AddFranchiseButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const { mutate } = useMutation<ResponseType, Error, RequestType>({
    mutationFn: async ({ json }) => {
      const res = await api({
        json: {
          name: json.name,
          phoneNumber: json.phoneNumber,
          expireAt: json.expireAt,
        },
      });
      if (!res.ok) {
        throw await res.json();
      }
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ["franchise"] });
      toast.success(data.message);
      setIsOpen(false);
      return data;
    },
  });

  function onSubmit(values: z.infer<typeof franchiseSchema>) {
    mutate({ json: values });
  }

  const form = useForm<z.infer<typeof franchiseSchema>>({
    resolver: zodResolver(franchiseSchema),
    defaultValues: {
      name: "",
      phoneNumber: "",
      expireAt: "",
    },
  });

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            className="absolute right-0 bg-white/50 rounded-lg shadow-lg w-40 "
            variant="outline"
          >
            Add New Franchise
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7] p-6 rounded-md shadow-lg">
          <DialogHeader>
            <DialogTitle>Add New Brand</DialogTitle>
            <DialogDescription>
              Enter details to create a brand.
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
                    <FormLabel>Franchise Name</FormLabel>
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
                    <FormLabel>Mall Admin Number</FormLabel>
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
                name="expireAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiration days</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        className="bg-transparent border-black"
                        {...field}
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

export default AddFranchiseButton;

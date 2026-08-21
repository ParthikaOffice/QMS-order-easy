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
import { useUpdateFranchise } from "@/feature/admin/franchise/hooks/useUpdateFranchise";
import { franchiseSchema } from "@/zodSchema/franchiseSchema.";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "../ui/button";

const UpdateFranchise = ({
  franchiseId,
  franchise,
}: {
  franchiseId: string;
  franchise: z.infer<typeof franchiseSchema>;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const updateMutation = useUpdateFranchise();
  const queryClient = useQueryClient();
  const form = useForm<z.infer<typeof franchiseSchema>>({
    resolver: zodResolver(franchiseSchema),
    defaultValues: {
      name: franchise.name || "",
      phoneNumber: franchise.phoneNumber || "",
      expireAt: franchise.expireAt
        ? new Date(franchise.expireAt).toISOString().split("T")[0]
        : "",
    },
  });

  const handleUpdate = async ({
    franchiseId,
    data,
  }: {
    franchiseId: string;
    data: z.infer<typeof franchiseSchema>;
  }) => {
    updateMutation.mutate(
      {
        franchiseId: franchiseId,
        values: {
          name: data.name,
          phoneNumber: data.phoneNumber,
          expireAt: data.expireAt,
        },
      },
      {
        onSuccess: (data) => {
          toast.success(data.message);
          queryClient.invalidateQueries({ queryKey: ["franchise"] });
          form.reset();
          setIsOpen(false);
        },

        onError: (error) => {
          toast.message(`Failed to delete franchise.${error}`);
        },
      }
    );
  };

  function onSubmit(values: z.infer<typeof franchiseSchema>) {
    handleUpdate({ franchiseId: franchiseId, data: values });
  }

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger
          className="hover:bg-transparent mt-4 mr-3 bg-white/50 text-black hover:size-lg border-white"
          asChild
        >
          <Button
            className="hover:bg-transparent mt-4 mr-3 bg-white/50 text-black hover:size-lg"
            variant="outline"
          >
            Update
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7] p-6 rounded-md shadow-lg">
          <DialogHeader>
            <DialogTitle>Update Franchise</DialogTitle>
            <DialogDescription>
              Enter details to update Franchise.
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
                      placeholder={`${franchise.name}`}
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
                      placeholder={`${franchise.phoneNumber}`}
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
                render={({ field: { value, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Expiration days</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder={`${franchise.expireAt
                          ? new Date(franchise.expireAt).toISOString().split("T")[0]
                          : ""}`}
                        className="bg-transparent border-black"
                        value={value}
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

export default UpdateFranchise;

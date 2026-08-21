import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDeleteFranchise } from "@/feature/admin/franchise/hooks/useDeleteFranchise";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";

interface DeleteButtonProps {
 franchiseId: string;
}



const DeleteFranchise = ({ franchiseId }: DeleteButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const deleteMutation = useDeleteFranchise();

  const handleDelete = async () => {
    deleteMutation.mutate({franchiseId}, {
      onSuccess: (data) => {
        toast.success(data.message);
        setIsOpen(false);
      },
      onError: (error) => {
        toast.error(`Error : ${error}`)
      },
    });
  };
  

  function onSubmit() {
        handleDelete();
  }

  return (
    <div>
      {/* <div className="grid w-full max-w-sm items-center gap-1.5">
          <Label htmlFor="picture">Picture</Label>
          <Input ref={imageRef} id="picture" type="file" />
        </div>
        <Button onClick={handleClick}>Test upload</Button> */}
  <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger
          className="hover:bg-transparent bg-white/50 mt-4 mr-3 hover:size-lg"
          asChild
        >
          <Button
            className="hover:bg-transparent mt-4 mr-3 bg-white/50 text-black hover:size-lg"
            variant="outline"
          >
            Delete
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7]  ">
          <DialogHeader>
            <DialogTitle>Delete</DialogTitle>
            <DialogDescription className="text-lg text-gray-700">
              Are you sure want to delete ?
            </DialogDescription>
          </DialogHeader>
          <Button type="submit" className="inline-block" onClick={() => onSubmit()} disabled={deleteMutation.isPending}>
            Yes
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DeleteFranchise;

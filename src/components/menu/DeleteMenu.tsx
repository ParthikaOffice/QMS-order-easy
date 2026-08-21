import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useDelete } from "@/feature/admin/outlet/hooks/useDelete";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
  
  interface DeleteButtonProps {
   menuId: string;
   url: string;
  }
  
  const Delete = ({ menuId, url }: DeleteButtonProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const deleteMutation = useDelete();
    const queryClient = useQueryClient();
  
    const handleDelete = async () => {
      deleteMutation.mutate({menuId, url}, {
        onSuccess: (data) => {
          toast.success(data.message);
          setIsOpen(false);
          queryClient.invalidateQueries({ queryKey: ["menu"] });
        },
        
        
        onError: (error) => {
          toast.error(error.message);
        },
      },
      
    );
    
      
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
            className="hover:bg-transparent mt-4 mr-3 hover:size-lg"
            asChild
          >
            <Button
              className=" bg-white/50 rounded-lg shadow-lg w-auto "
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
  
  export default Delete;
  
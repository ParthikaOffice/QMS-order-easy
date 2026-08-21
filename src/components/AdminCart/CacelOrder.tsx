import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCancelOrder } from "@/feature/userOrder/hooks/useCancelOrder";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
  
  interface DeleteButtonProps {
   orderId: string;
   outletId: string;
  }
  
  const CancelOrder = ({ orderId, outletId }: DeleteButtonProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const queryClient = useQueryClient();
    const { mutate: cancelMutate, isPending } = useCancelOrder();
  
    const handleCancelOrder = async () => {
        cancelMutate(orderId, {
        onSuccess: (data: { message: string }) => {
          toast.success(data.message);
          setIsOpen(false);
          queryClient.invalidateQueries({ queryKey: ["cart_outlet_id",outletId] });
        },
        
        onError: (error: Error) => {
          toast.error(`Error : ${error.message}`)
        },
      });
    };
  
    function onSubmit() {
          handleCancelOrder();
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
              className="hover:bg-transparent mt-4 mr-3 hover:size-lg bg-white/50 rounded-lg shadow-lg w-auto"
              variant="outline"
            >
              Cancel
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7]  ">
            <DialogHeader>
              <DialogTitle>Delete</DialogTitle>
              <DialogDescription className="text-lg text-gray-700">
                Are you sure want to cancel order?
              </DialogDescription>
            </DialogHeader>
            <Button type="submit" className="inline-block" onClick={() => onSubmit()}  disabled={isPending}>
              Yes
            </Button>
          </DialogContent>
        </Dialog>
      </div>
    );
  };
  
  export default CancelOrder;
  
  
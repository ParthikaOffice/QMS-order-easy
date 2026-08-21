import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useDeleteToken } from "@/feature/token/hooks/useDeleteToken";
import { Delete } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import { useCancelOrder } from "@/feature/userOrder/hooks/useCancelOrder";
import { useQueryClient } from "@tanstack/react-query";

interface outletIdProps {
  outletId: string;
}
const DeleteToken = ({ outletId }: outletIdProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { mutate: deleteToken } = useDeleteToken();
  const cancelOrderMutation = useCancelOrder();
  const  queryClient = useQueryClient()
  const orderId = localStorage.getItem("orderId");

  const handleDelete = async () => {
    deleteToken(outletId);
    toast.success("Token Deleted successfully");
    setIsOpen(false);
  };
  const handleCancelOrder = async () => {
    cancelOrderMutation.mutate(orderId!, {
      onSuccess: (data: { message: string }) => {
        toast.success(data.message);
        setIsOpen(false);
        queryClient.invalidateQueries({ queryKey: ["cart_outlet_id",outletId] });
      },
      
      onError: (error) => {
        toast.error(`Error : ${error}`)
      },
    });
  };
  const onSubmit = () => {
    handleDelete();
    handleCancelOrder();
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
        <Delete/>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7]  ">
          <DialogHeader>
            <DialogTitle>Delete</DialogTitle>
            <DialogDescription className="text-lg text-gray-700">
              Are you sure want to cancel order ?
            </DialogDescription>
          </DialogHeader>
          <Button
            type="submit"
            className="inline-block"
            onClick={() => onSubmit()}
            disabled={cancelOrderMutation.isPending}
          >
            Yes
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DeleteToken;

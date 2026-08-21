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
import { useState } from "react";

// import { useParams } from "next/navigation";//to get outlet id from params
interface descriptionProps{
  description: string;
}

const Description = ({description}:descriptionProps) => {
  const [isOpen, setIsOpen] = useState(false);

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
            className="bg-white/50 w-24 rounded-lg shadow-lg "
            variant="outline"
          >
            Description
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gradient-to-br from-[#0093E9] to-[#80D0C7]  ">
          <DialogHeader>
            <DialogTitle>Description</DialogTitle>
            <DialogDescription className="text-lg text-gray-700">
            
            {description}
            </DialogDescription>
          </DialogHeader>
          <Button onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Description;

import React from "react";
import Image from "next/image";
import Link from "next/link"; // Import Link
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface OutletProps {
  court: {
    id: string; // Added ID since it's being used
    Name: string;
    Image: string;
    Price: number;
    description: string; // Added description since it's being used
  };
}

const CourtCard: React.FC<OutletProps> = ({ court }) => {
  return (
    <div className="mt-40">
      <Card
        key={court.id}
        className="w-64 relative bg-transparent/5 backdrop-blur-sm p-4 rounded-lg shadow-lg hover:bg-white/50 max-h-fit"
      >
        <CardHeader>
          <div>
            <Image
              className="w-full rounded-lg"
              width={200}
              height={200}
              src={court.Image} // Fixed incorrect property access
              alt={court.Name} // Fixed incorrect property access
            />
          </div>
          <CardTitle>{court.Name}</CardTitle> {/* Fixed incorrect property access */}
        </CardHeader>
        <CardContent className="flex justify-between">
          <p>{court.description}</p> {/* Fixed incorrect property access */}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button className="bg-blue-600 hover:text-lg relative z-10 hover:text-black hover:bg-blue-700">
            Update
          </Button>
          <Button className="bg-red-600 hover:text-lg relative z-10 hover:text-black hover:bg-red-700">
            Delete
          </Button>
        </CardFooter>
        <Link
          href={`/admin/outlet/o/${court.id}`}
          className="absolute inset-0"
        ></Link>
      </Card>
    </div>
  );
};

export default CourtCard;

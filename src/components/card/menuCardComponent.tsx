import Image from "next/image";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
interface CourtCardProps {
  court: {
    id: number;
    Image: string;
    Name: string;
    Price: number;
  };
  onAddToCart: () => void;
}

const CourtCard: React.FC<CourtCardProps> = ({ court, onAddToCart }) => {
  return (
    <div>
      <div className="mt-40">
        <Card className="w-64 bg-white/50 backdrop-blur-sm p-4 rounded-lg shadow-lg">
          <CardHeader>
            <div>
              <Image
                className="w-full rounded-lg"
                width={200}
                height={200}
                src={court.Image}
                alt={court.Name}
              />
            </div>
            <CardTitle>{court.Name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Price: ₹{court.Price}</p>{" "}
          </CardContent>
          <CardFooter>
            <Button
              className="w-60 hover:bg-transparent hover:text-black"
              onClick={onAddToCart}
            >
              Add to Cart
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default CourtCard;

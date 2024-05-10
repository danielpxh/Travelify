import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <div>
      <h1>Hello user, Welcome to Travelify!</h1>
      <h2>Navigate our pages to find out more.</h2>
      <Button>About Us</Button>
      <Button>Try Travelify</Button>
    </div>
  );
}

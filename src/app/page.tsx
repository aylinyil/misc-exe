import { Portfolio } from "@/components/Portfolio";
import { getAboutNotebook } from "@/config/about";

export default function Home() {
  return <Portfolio aboutNotebook={getAboutNotebook()} />;
}

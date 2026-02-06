import HomeClient from "@/components/HomeClient";
import { getLibraryData } from "@/lib/library";

export default function HomePage() {
  const data = getLibraryData();

  return <HomeClient topics={data.topics} />;
}

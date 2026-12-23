import { TbCompass } from "react-icons/tb";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/kolam/button";
import { Empty } from "@/components/ui/kolam/empty";

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <main className="grid min-h-[calc(100dvh-3.5rem)] place-items-center p-6 lg:min-h-dvh">
      <Empty
        className="max-w-lg"
        icon={<TbCompass />}
        title="There is no page here"
        description="Check the address, or start from the full list of components."
        action={<Button onClick={() => navigate("/")}>See all components</Button>}
      />
    </main>
  );
}

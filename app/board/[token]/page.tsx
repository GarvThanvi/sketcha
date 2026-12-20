import Canvas from "@/components/canvas/Canvas";
import { Suspense } from "react";

const BoardPage = async ({
  params,
}: {
  params: Promise<{ token: string }>;
}) => {
  return (
    <Suspense fallback={<div>Loading board...</div>}>
      <BoardContent params={params} />
    </Suspense>
  );
};

async function BoardContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <main className="h-screen w-screen overflow-hidden">
      <Canvas boardToken={token} />
    </main>
  );
}

export default BoardPage;

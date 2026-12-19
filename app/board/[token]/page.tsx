import Canvas from "@/components/canvas/Canvas";

const BoardPage = async ({
  params,
}: {
  params: Promise<{ token: string }>;
}) => {
  const { token } = await params;

  return (
    <main className="h-screen w-screen overflow-hidden">
      <Canvas boardToken={token} />
    </main>
  );
};

export default BoardPage;

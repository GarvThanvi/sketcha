interface ShareModalProps {
  isShareOpen: boolean;
}

export default function ShareModal({ isShareOpen }: ShareModalProps) {
    console.log(isShareOpen)
  if (!isShareOpen) {
    return;
  }

  return (
    <>
      <div className="h-screen flex justify-center items-center">
        Share Modal
      </div>
    </>
  );
}

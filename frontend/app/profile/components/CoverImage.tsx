import Image from "next/image";
import { cn } from "@/lib/utils";

type CoverImageProps = {
  className?: string;
  coverUrl?: string | null;
  previewUrl?: string | null;
};

const CoverImage = ({ className, coverUrl, previewUrl }: CoverImageProps) => {
  const remoteSrc =
    !previewUrl && coverUrl?.startsWith("https://") ? coverUrl : null;

  return (
    <div
      aria-hidden
      className={cn(
        "relative overflow-hidden bg-gradient-to-r from-primary/80 via-primary/50 to-accent",
        className,
      )}
    >
      {previewUrl ? (
        // Staged local file preview; <img> handles blob: object URLs directly.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
      ) : remoteSrc ? (
        <Image
          fill
          src={remoteSrc}
          alt=""
          sizes="100vw"
          className="object-cover"
        />
      ) : null}
    </div>
  );
};

export default CoverImage;

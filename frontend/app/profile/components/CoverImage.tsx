import { cn } from "@/lib/utils";

// Placeholder until users can upload a cover image.
const CoverImage = ({ className }: { className?: string }) => {
  return (
    <div
      aria-hidden
      className={cn(
        "bg-gradient-to-r from-primary/80 via-primary/50 to-accent",
        className,
      )}
    />
  );
};

export default CoverImage;

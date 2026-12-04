import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AdminButtonProps } from "../interfaces";

export const AdminButton = ({ className, ...props }: AdminButtonProps) => {
  return (
    <Button
      type="button"
      className={cn("h-11 rounded-full px-5 transition motion-safe:active:scale-[0.97]", className)}
      {...props}
    />
  );
};

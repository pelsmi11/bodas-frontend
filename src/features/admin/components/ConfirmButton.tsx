import { cn } from "@/lib/utils";
import { useConfirm } from "../hooks";
import type { ConfirmButtonProps } from "../interfaces";
import { AdminButton } from "./AdminButton";

/** Destructive actions ask once more in place. */
export const ConfirmButton = ({ children, question, onConfirm, ...props }: ConfirmButtonProps) => {
  const { asking, press } = useConfirm(onConfirm);

  return (
    <AdminButton
      variant="outline"
      {...props}
      className={cn(props.className, asking && "border-destructive")}
      onClick={press}
    >
      <span aria-live="polite" className="flex items-center gap-2">
        {asking ? question : children}
      </span>
    </AdminButton>
  );
};

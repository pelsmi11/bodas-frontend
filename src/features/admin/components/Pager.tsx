import type { PagerProps } from "../interfaces";
import { AdminButton } from "./AdminButton";

export const Pager = ({ page, onPage }: PagerProps) => {
  if (page.totalPages <= 1) return null;
  return (
    <nav aria-label="Páginas" className="mt-8 flex items-center justify-center gap-4">
      <AdminButton variant="outline" disabled={page.number === 0} onClick={() => onPage(page.number - 1)}>
        Anterior
      </AdminButton>
      <span className="text-sm text-muted-foreground">
        {page.number + 1} de {page.totalPages}
      </span>
      <AdminButton
        variant="outline"
        disabled={page.number + 1 >= page.totalPages}
        onClick={() => onPage(page.number + 1)}
      >
        Siguiente
      </AdminButton>
    </nav>
  );
};

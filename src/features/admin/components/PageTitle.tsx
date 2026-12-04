import type { PageTitleProps } from "../interfaces";

export const PageTitle = ({ children, aside }: PageTitleProps) => {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-4xl text-balance lining-nums">{children}</h1>
      {aside}
    </div>
  );
};

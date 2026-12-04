import { EmptyState, LoadState, PageTitle, Pager, PhotoSheet } from "../components";
import { usePendingPage } from "../hooks";

export const PendingPage = () => {
  const { data, error, loading, reload, setPage } = usePendingPage();

  return (
    <>
      <PageTitle>
        {data?.totalElements ? `Fotos por revisar: ${data.totalElements}` : "Fotos por revisar"}
      </PageTitle>
      <LoadState loading={loading} error={error} onRetry={reload} />
      {data?.content.length === 0 && (
        <EmptyState title="Todo revisado">
          Las fotos que la moderación automática no decida aparecerán aquí.
        </EmptyState>
      )}
      {data && data.content.length > 0 && (
        <>
          <PhotoSheet photos={data.content} onChanged={reload} />
          <Pager page={data} onPage={setPage} />
        </>
      )}
    </>
  );
};

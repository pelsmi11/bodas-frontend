import { ChevronRight, Plus, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  AdminButton,
  EmptyState,
  EventDate,
  EventForm,
  LoadState,
  PageTitle,
  Pager,
  Panel,
} from "../components";
import { useEventsPage } from "../hooks";
import { eventLink, eventStateLabel, listItem, photoCountLabel } from "../utils/functions";

export const EventsPage = () => {
  const {
    data,
    error,
    loading,
    reload,
    busy,
    creating,
    openForm,
    closeForm,
    create,
    draft,
    setDraft,
    search,
    setPage,
  } = useEventsPage();

  return (
    <>
      <PageTitle
        aside={
          !creating && (
            <AdminButton onClick={openForm}>
              <Plus aria-hidden="true" /> Crear boda
            </AdminButton>
          )
        }
      >
        Bodas
      </PageTitle>
      <AnimatePresence mode="popLayout">
        {creating && (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <Panel className="mb-8">
              <h2 className="mb-4 text-2xl">Nueva boda</h2>
              <EventForm
                busy={busy}
                submitLabel="Crear boda"
                onSubmit={(input) => void create(input)}
                onCancel={closeForm}
              />
            </Panel>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div layout="position" layoutDependency={creating}>
        <div role="search" className="relative mb-6 max-w-md">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            className="h-11 rounded-full bg-card pl-11 pr-4"
            type="search"
            aria-label="Buscar por nombre o código"
            placeholder="Buscar por nombre o código"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} />
        {data?.content.length === 0 &&
          (search ? (
            <EmptyState title="Sin resultados">Ninguna boda coincide con «{search}».</EmptyState>
          ) : (
            <EmptyState title="Aún no hay bodas">Crea la primera para obtener su código QR.</EmptyState>
          ))}
        {data && data.content.length > 0 && (
          <>
            <ul className="grid gap-4 lg:grid-cols-2">
              {data.content.map((event, index) => {
                const state = eventStateLabel(event);
                return (
                  <motion.li key={event.id} {...listItem(index)}>
                    <Link
                      to={eventLink(event)}
                      className="group flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition hover:border-accent motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <EventDate iso={event.eventDate} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate pr-1 font-display text-2xl italic text-primary">
                          {event.name}
                        </span>
                        <span className="mt-0.5 block text-sm tracking-wide tabular-nums text-muted-foreground">
                          {event.token}
                        </span>
                        <span className="mt-0.5 block text-sm text-muted-foreground">
                          {photoCountLabel(event.photoCount)}
                          {event.rejectedCount > 0 && `, ${event.rejectedCount} rechazadas`}
                        </span>
                      </span>
                      {event.pendingCount > 0 && <Badge>{event.pendingCount} sin moderar</Badge>}
                      {state && <Badge variant="outline">{state}</Badge>}
                      <ChevronRight
                        className="size-5 shrink-0 text-muted-foreground transition group-hover:text-primary motion-safe:group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
            <Pager page={data} onPage={setPage} />
          </>
        )}
      </motion.div>
    </>
  );
};

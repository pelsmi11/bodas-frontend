import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { AdminButton, EventGuests, EventHeader, EventPhotos, EventSummary, LoadState } from "../components";
import { useEventDetailPage } from "../hooks";
import { EVENT_TABS } from "../utils/constants";

export const EventDetailPage = () => {
  const { event, eventId, error, loading, reload, tab, selectTab } = useEventDetailPage();

  if (!event) return <LoadState loading={loading} error={error} onRetry={reload} />;

  return (
    <>
      <Link
        to="/admin/events"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Todas las bodas
      </Link>
      <EventHeader key={event.id} event={event} onChanged={reload} />
      <div className="mb-6 flex w-full gap-1 rounded-full border border-border bg-card p-1 sm:w-fit">
        {EVENT_TABS.map(([key, label]) => (
          <AdminButton
            key={key}
            aria-pressed={tab === key}
            variant="ghost"
            className="relative isolate flex-1 px-4 hover:bg-transparent hover:text-foreground sm:px-6"
            onClick={() => selectTab(key)}
          >
            {tab === key && (
              <motion.span
                layoutId="event-tab"
                className="absolute inset-0 -z-10 bg-secondary"
                style={{ borderRadius: 9999 }}
              />
            )}
            {label}
          </AdminButton>
        ))}
      </div>
      <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {tab === "guests" ? (
          <EventGuests eventId={eventId} />
        ) : tab === "summary" ? (
          <EventSummary eventId={eventId} />
        ) : (
          <EventPhotos eventId={eventId} />
        )}
      </motion.div>
    </>
  );
};

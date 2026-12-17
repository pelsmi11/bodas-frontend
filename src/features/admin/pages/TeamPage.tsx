import { AnimatePresence, motion } from "motion/react";
import { Input } from "@/components/ui/input";
import { AdminButton, ConfirmButton, LoadState, PageTitle, Panel } from "../components";
import { useTeamPage } from "../hooks";
import { listItem } from "../utils/functions";

export const TeamPage = () => {
  const { data, error, loading, reload, busy, email, setEmail, grant, revoke } = useTeamPage();

  return (
    <>
      <PageTitle>Equipo</PageTitle>
      <p className="mb-6 max-w-prose text-muted-foreground">
        Cada administrador gestiona todas las bodas. Quien reciba acceso debe volver a iniciar sesión; a quien
        se le retire lo conserva hasta que caduque su sesión actual.
      </p>
      <Panel className="mb-6">
        <form onSubmit={(event) => void grant(event)} className="flex flex-wrap items-end gap-2">
          <label htmlFor="grant-email" className="w-full text-sm font-medium">
            Correo de una cuenta ya registrada
          </label>
          <Input
            id="grant-email"
            className="h-11 min-w-56 flex-1 rounded-full px-5"
            type="email"
            required
            disabled={Boolean(error)}
            placeholder="nombre@ejemplo.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <AdminButton type="submit" disabled={busy || Boolean(error)}>
            Dar acceso
          </AdminButton>
        </form>
      </Panel>
      <LoadState loading={loading} error={error} onRetry={reload} />
      {data && (
        <Panel className="py-2 sm:py-2">
          <ul className="divide-y divide-border">
            <AnimatePresence>
              {data.map((member, index) => (
                <motion.li
                  key={member.sub}
                  {...listItem(index)}
                  exit={{ opacity: 0 }}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <span className="break-all">{member.email ?? member.sub}</span>
                  <ConfirmButton
                    disabled={busy}
                    question="¿Quitar el acceso?"
                    onConfirm={() => void revoke(member.sub)}
                  >
                    Quitar acceso
                  </ConfirmButton>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </Panel>
      )}
    </>
  );
};

import { useState, type FormEvent } from "react";
import { adminApi } from "@/services/admin.service";
import { useAdminAction } from "./useAdminAction";
import { useAdminData } from "./useAdminData";

export const useTeamPage = () => {
  const [email, setEmail] = useState("");
  const { busy, run } = useAdminAction();
  const members = useAdminData(adminApi.members);

  const grant = async (event: FormEvent) => {
    event.preventDefault();
    const ok = await run(() => adminApi.grant(email.trim()), "Acceso concedido", {
      404: "Ninguna cuenta confirmada usa ese correo. Pide a la persona que se registre primero.",
    });
    if (!ok) return;
    setEmail("");
    members.reload();
  };
  const revoke = async (sub: string) => {
    const ok = await run(() => adminApi.revoke(sub), "Acceso retirado", {
      409: "No puedes quitarte el acceso a ti mismo.",
    });
    if (ok) members.reload();
  };

  return { ...members, busy, email, setEmail, grant, revoke };
};

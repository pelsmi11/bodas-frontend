import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { normalizeEventCode } from "@/lib/eventCode";

export const useCodeEntry = () => {
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const token = normalizeEventCode(value);
    if (!token) return;
    navigate(`/event/${encodeURIComponent(token)}/upload`);
  };

  return { value, setValue, handleSubmit };
};

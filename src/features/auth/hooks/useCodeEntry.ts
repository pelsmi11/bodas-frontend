import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export const useCodeEntry = () => {
  const navigate = useNavigate();
  const [value, setValue] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const token = value.trim();
    if (!token) return;
    navigate(`/event/${encodeURIComponent(token)}`);
  };

  return { value, setValue, handleSubmit };
};

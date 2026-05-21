import type { Photo, UploadPhotoParams } from "@/types";

const PLACEHOLDER_PHOTOS: Photo[] = Array.from({ length: 20 }, (_, i) => ({
  id: `placeholder-${i}`,
  public_url: `https://picsum.photos/seed/wedding${i}/600/800`,
  uploader_name: [
    "Ana", "Carlos", "María", "Pedro", "Lucía",
    "Sofía", "Diego", "Camila", "Javier", "Valentina",
    "Mateo", "Isabella", "Andrés", "Emma", "Nicolás",
    "Laura", "Gabriel", "Daniela", "Tomás", "Paula",
  ][i],
  message: [
    "¡Felicidades!", "Que viva el amor 💍", "Inolvidable",
    "Para siempre", "Brindis 🥂", "Qué momento",
    "Los amo", "Bailando toda la noche", "Recuerdo eterno",
    "", "¡Vivan los novios!", "El mejor día",
    "Hermosa boda", "Un sueño hecho realidad", "Amor eterno",
    "Gracias por invitarnos", "¡Salud!", "Noche mágica",
    "Los queremos mucho", "Felicidad siempre",
  ][i],
  created_at: new Date(Date.now() - i * 60_000).toISOString(),
}));

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function getPhotosByEventId(eventId: string): Promise<Photo[]> {
  await delay(800);
  void eventId;
  return [...PLACEHOLDER_PHOTOS];
}

export async function uploadPhoto(params: UploadPhotoParams): Promise<Photo> {
  await delay(1500);
  const photo: Photo = {
    id: crypto.randomUUID(),
    public_url: URL.createObjectURL(params.file),
    uploader_name: params.uploader_name || null,
    message: params.message || null,
    created_at: new Date().toISOString(),
  };
  return photo;
}

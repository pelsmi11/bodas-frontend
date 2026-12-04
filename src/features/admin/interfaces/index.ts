import type { ComponentProps, ReactNode } from "react";
import type { Button } from "@/components/ui/button";
import type { AdminEvent, AdminPhoto, EventInput, Page, UploadsPerHour } from "@/types/admin";

export type AdminButtonProps = ComponentProps<typeof Button>;

export interface ConfirmButtonProps extends Omit<AdminButtonProps, "onClick"> {
  question: string;
  onConfirm: () => void;
}

export interface PanelProps {
  className?: string;
  children: ReactNode;
}

export interface PageTitleProps {
  children: ReactNode;
  aside?: ReactNode;
}

export interface LoadStateProps {
  loading: boolean;
  error: string;
  onRetry: () => void;
}

export interface EmptyStateProps {
  title: string;
  children: ReactNode;
}

export interface PagerProps {
  page: Page<unknown>;
  onPage: (page: number) => void;
}

export interface EventDateProps {
  iso: string | null;
}

export interface EventFormProps {
  event?: AdminEvent;
  busy: boolean;
  submitLabel: string;
  onSubmit: (input: EventInput) => void;
  onCancel: () => void;
}

export interface EventHeaderProps {
  event: AdminEvent;
  onChanged: () => void;
}

/** Sections of the event detail page. */
export interface EventSectionProps {
  eventId: number;
}

export interface PhotoSheetProps {
  photos: AdminPhoto[];
  onChanged: () => void;
}

export interface PhotoViewerProps {
  photo: AdminPhoto;
  position: number;
  total: number;
  marked: boolean;
  busy: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  onMark: () => void;
  onApprove: () => void;
  onReject: () => void;
  onRemove: () => void;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export interface UploadsChartProps {
  rows: UploadsPerHour[];
}

export type UploadUnit = "hour" | "day";

export interface UploadBucket {
  start: Date;
  uploads: number;
}

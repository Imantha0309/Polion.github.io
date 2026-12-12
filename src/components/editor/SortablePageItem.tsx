"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CSSProperties } from "react";

interface SortablePageItemProps {
  id: string;
  title: string;
}

export function SortablePageItem({ id, title }: SortablePageItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-grab rounded-md border border-border bg-card p-3 shadow-sm transition-colors hover:border-secondary active:cursor-grabbing"
    >
      <span className="text-sm font-medium">{title}</span>
    </li>
  );
}

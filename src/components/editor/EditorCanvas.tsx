"use client";

import { useEffect, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
} from "@dnd-kit/sortable";
import type { Website, WebsitePage } from "@/types";
import { setPageOrder } from "@/services/websiteService";
import { SortablePageItem } from "./SortablePageItem";

interface EditorCanvasProps {
  website: Website;
}

export function EditorCanvas({ website }: EditorCanvasProps) {
  const [pages, setPages] = useState<WebsitePage[]>(website.pages ?? []);
  const sensors = useSensors(useSensor(PointerSensor));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    setPages((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      if (oldIndex === -1 || newIndex === -1) {
        return items;
      }
      return arrayMove(items, oldIndex, newIndex);
    });
  }

  // Best-effort persistence of the new ordering.
  useEffect(() => {
    const orderedIds = pages.map((page) => page.id);
    setPageOrder(website.id, orderedIds).catch(() => {
      // The editor remains usable without a database connection.
    });
  }, [pages, website.id]);

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <SortableContext items={pages.map((page) => page.id)}>
        <ul className="space-y-2">
          {pages.map((page) => (
            <SortablePageItem key={page.id} id={page.id} title={page.title} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

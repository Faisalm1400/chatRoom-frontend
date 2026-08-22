"use client";

import {
  useEffect,
  useRef,
} from "react";

import type { Message } from "@/hooks/useMessageSocket";

interface MessageItemProps {
  message: Message;
  currentUserId: string;
  onSeen: (messageId: string) => Promise<boolean>;
}

export function MessageItem({
  message,
  currentUserId,
  onSeen,
}: MessageItemProps) {
  const elementRef =
    useRef<HTMLDivElement | null>(null);

  const markingRef = useRef(false);

  useEffect(() => {
    /**
     * Never mark our own messages as read.
     */
    if (
      !currentUserId ||
      message.senderId === currentUserId
    ) {
      return;
    }

    const element = elementRef.current;

    if (!element) {
      return;
    }

    const observer =
      new IntersectionObserver(
        async ([entry]) => {
          /**
           * Message must be at least 50% visible.
           */
          if (
            !entry.isIntersecting ||
            entry.intersectionRatio < 0.5
          ) {
            return;
          }

          /**
           * Prevent concurrent calls from
           * IntersectionObserver.
           */
          if (markingRef.current) {
            return;
          }

          markingRef.current = true;

          try {
            await onSeen(message.id);
          } finally {
            markingRef.current = false;
          }
        },
        {
          threshold: 0.5,
        },
      );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [
    message.id,
    message.senderId,
    currentUserId,
    onSeen,
  ]);

  const isMine =
    message.senderId === currentUserId;

  return (
    <div
      ref={elementRef}
      className={
        isMine
          ? "flex justify-end"
          : "flex justify-start"
      }
    >
      <div
        className={
          isMine
            ? "max-w-[70%] rounded-lg bg-primary px-4 py-2 text-primary-foreground"
            : "max-w-[70%] rounded-lg bg-muted px-4 py-2"
        }
      >
        {message.content}
      </div>
    </div>
  );
}
"use client";

import { useSyncExternalStore } from "react";

/**
 * Feedback messages, shown by the dock (components/layout/dock.tsx) rather than a toast stack.
 * Successes and info clear themselves; errors stay until dismissed.
 */

type ToastType = "success" | "error" | "info";

type ToastOptions = {
  title: string;
  type?: ToastType;
  /** milliseconds before the message clears itself; 0 keeps it until dismissed */
  timeout?: number;
  /** re-adding an id replaces that message and shows it again */
  id?: string;
};

type ToastMessage = {
  id: string;
  /** unique per add, so a repeated message still counts as new */
  key: number;
  title: string;
  type: ToastType;
};

const DEFAULT_TIMEOUT = 1600;
const EMPTY: readonly ToastMessage[] = [];

let messages: readonly ToastMessage[] = EMPTY;
let counter = 0;
const listeners = new Set<() => void>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

const emit = () => {
  for (const listener of listeners) listener();
};

const close = (id: string) => {
  clearTimeout(timers.get(id));
  timers.delete(id);

  const next = messages.filter((message) => message.id !== id);
  if (next.length !== messages.length) {
    messages = next;
    emit();
  }
};

const add = ({ title, type = "info", timeout, id }: ToastOptions): string => {
  counter += 1;
  const messageId = id ?? `toast-${counter}`;

  clearTimeout(timers.get(messageId));
  messages = [
    ...messages.filter((message) => message.id !== messageId),
    { id: messageId, key: counter, title, type },
  ];

  const duration = timeout ?? (type === "error" ? 0 : DEFAULT_TIMEOUT);
  if (duration > 0) {
    timers.set(
      messageId,
      setTimeout(() => close(messageId), duration),
    );
  }

  emit();
  return messageId;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const useToasts = () =>
  useSyncExternalStore(
    subscribe,
    () => messages,
    () => EMPTY,
  );

const toast = { add, close } as const;

export { toast, useToasts };
export type { ToastMessage, ToastOptions, ToastType };

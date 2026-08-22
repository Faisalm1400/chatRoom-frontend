"use client";

import { useState } from "react";

import { SocketStatus } from "@/components/chat/SocketStatus";
import { ConversationList } from "@/components/chat/ConversationList";
import { useChat } from "@/hooks/useChat";

export default function HomePage() {
  const [
    selectedConversationId,
    setSelectedConversationId,
  ] = useState<string | null>(null);

  const {
    messages,
    loading,
    error,
    connected,
    send,
  } = useChat(
    selectedConversationId,
  );

  return (
    <main className="flex h-screen flex-col">
      <header className="flex h-16 items-center justify-between border-b px-6">
        <h1 className="text-xl font-semibold">
          OT Chat
        </h1>

        <SocketStatus />
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Conversation sidebar */}
        <aside className="w-80 shrink-0 border-r">
          <div className="border-b px-4 py-3">
            <h2 className="font-semibold">
              Conversations
            </h2>
          </div>

          <div className="overflow-y-auto">
            <ConversationList
              selectedConversationId={
                selectedConversationId
              }
              onSelect={
                setSelectedConversationId
              }
            />
          </div>
        </aside>

        {/* Chat area */}
        <section className="flex min-w-0 flex-1 flex-col">
          {!selectedConversationId ? (
            <div className="flex flex-1 items-center justify-center">
              <div className="text-center">
                <h2 className="text-lg font-semibold">
                  Welcome to OT Chat
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  Select a conversation
                  to start chatting.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat header */}
              <div className="flex h-16 items-center border-b px-6">
                <div>
                  <h2 className="font-semibold">
                    Chat
                  </h2>

                  <p className="text-xs text-muted-foreground">
                    {connected
                      ? "Connected"
                      : "Connecting..."}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6">
                {loading && (
                  <p className="text-sm text-muted-foreground">
                    Loading messages...
                  </p>
                )}

                {error && (
                  <p className="text-sm text-destructive">
                    {error}
                  </p>
                )}

                <div className="space-y-3">
                  {messages.map(
                    (message) => (
                      <div
                        key={
                          message.id
                        }
                        className="rounded-lg bg-muted px-4 py-2"
                      >
                        {
                          message.content
                        }
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Temporary input */}
              <div className="border-t p-4">
                <form
                  onSubmit={async (
                    event,
                  ) => {
                    event.preventDefault();

                    const form =
                      event.currentTarget;

                    const input =
                      form.elements.namedItem(
                        "message",
                      ) as HTMLInputElement;

                    const content =
                      input.value.trim();

                    if (!content) {
                      return;
                    }

                    try {
                      await send(
                        content,
                      );

                      input.value =
                        "";
                    } catch (
                      error
                    ) {
                      console.error(
                        error,
                      );
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    name="message"
                    placeholder="Type a message..."
                    className="flex-1 rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                    disabled={
                      !connected
                    }
                  />

                  <button
                    type="submit"
                    disabled={
                      !connected
                    }
                    className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Send
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

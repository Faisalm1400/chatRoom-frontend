"use client";

interface MessageInputProps {
  connected: boolean;
  onSend: (content: string) => Promise<unknown>;
}

export function MessageInput({
  connected,
  onSend,
}: MessageInputProps) {
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const form = event.currentTarget;

    const input = form.elements.namedItem(
      "message",
    ) as HTMLInputElement;

    const content = input.value.trim();

    if (!content) {
      return;
    }

    try {
      await onSend(content);
      input.value = "";
    } catch (error) {
      console.error(
        "Failed to send message:",
        error,
      );
    }
  };

  return (
    <div className="border-t p-4">
      <form
        onSubmit={handleSubmit}
        className="flex gap-2"
      >
        <input
          name="message"
          placeholder="Type a message..."
          className="flex-1 rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          disabled={!connected}
        />

        <button
          type="submit"
          disabled={!connected}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
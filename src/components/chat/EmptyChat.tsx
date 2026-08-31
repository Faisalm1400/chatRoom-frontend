export function EmptyChat() {
  return (
    <section className="flex min-w-0 flex-1 items-center justify-center">
      <div className="text-center">
        <h2 className="text-lg font-semibold">
          Welcome to OT Chat
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Select a conversation to start chatting.
        </p>
      </div>
    </section>
  );
}
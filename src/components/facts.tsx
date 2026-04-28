type Fact = [name: string, value: React.ReactNode];

/** Leaves out the facts that do not apply. */
export function Facts({ facts }: { facts: (Fact | "" | false | undefined)[] }) {
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-3">
      {facts
        .filter((fact) => !!fact)
        .map(([name, value]) => (
          <div key={name} className="min-w-0">
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="mt-0.5 tabular-nums">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

export function Code({ children }: { children: string }) {
  return <code className="font-mono wrap-anywhere">{children}</code>;
}

import type { ReactNode } from "react";
import { Btn, BtnLink } from "../Kit/Button";
import { EmptyCard } from "../Kit/EmptyCard";
import { loadErrorCopy, loadFailure, type QueryLike } from "./loadError";

interface MessageProps {
  variant?: "message";
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
}

interface ErrorProps {
  variant: "error";
  /** The query that failed; "Try again" refetches it. */
  query: QueryLike;
  /** What couldn't be loaded, e.g. "this trip". */
  what: string;
  /** Where "Sign in" goes when the session ended; guests re-enter their group code instead. */
  signInHref?: string;
}

export type StateMessageProps = MessageProps | ErrorProps;

/** A "not found" or "couldn't load" card. It has no chrome of its own, so pages, guest pages and trip tabs share it. */
export function StateMessage(props: StateMessageProps) {
  if (props.variant === "error") return <ErrorMessage {...props} />;
  const { title, body, actionLabel, onAction, children } = props;

  return (
    <EmptyCard scheme='green' title={title} body={body}>
      {children}
      {actionLabel && onAction ? <Btn onClick={onAction}>{actionLabel}</Btn> : null}
    </EmptyCard>
  );
}

function ErrorMessage({ query, what, signInHref = "/login" }: ErrorProps) {
  const failure = loadFailure(query.error);
  const copy = loadErrorCopy(failure === "missing" ? "failed" : failure, what);

  return (
    <EmptyCard scheme='red' title={copy.title} body={copy.body} role='alert'>
      {copy.action === "sign-in" ? (
        <BtnLink href={signInHref}>Sign in</BtnLink>
      ) : (
        <Btn onClick={() => query.refetch()} disabled={query.isFetching}>
          {query.isFetching ? "Trying again…" : "Try again"}
        </Btn>
      )}
    </EmptyCard>
  );
}

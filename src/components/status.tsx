import {
  Ban,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  CircleX,
  Clock,
  Send,
  TimerOff,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { AttemptStatus, PaymentStatus, RefundStatus } from "@/lib/admin";

type Value = PaymentStatus | AttemptStatus | RefundStatus;

const looks: Record<Value, [LucideIcon, string]> = {
  open: [Clock, "bg-info-soft text-info"],
  pending: [Clock, "bg-info-soft text-info"],
  sending: [Send, "bg-info-soft text-info"],
  paid: [CircleCheck, "bg-success-soft text-success"],
  succeeded: [CircleCheck, "bg-success-soft text-success"],
  // Not a failure, so it does not look like one.
  unknown: [CircleHelp, "bg-warning-soft text-warning"],
  needs_review: [CircleAlert, "bg-warning-soft text-warning"],
  failed: [CircleX, "bg-danger-soft text-danger"],
  expired: [TimerOff, "bg-muted text-muted-foreground"],
  not_created: [Ban, "bg-muted text-muted-foreground"],
};

export function Status({
  value,
  label,
}: {
  value: Value;
  label: string;
}) {
  const [Icon, look] = looks[value];
  return (
    <Badge className={`h-6 px-2.5 ${look}`}>
      <Icon aria-hidden />
      {label}
    </Badge>
  );
}

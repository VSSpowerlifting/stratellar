import type { ReactNode } from "react";
import { FirmCover } from "./firm-cover";

/** The head for About and Contact: the firm cover, with an optional bed and facts beside the standfirst. */
export function FirmHead(props: {
  kicker: string;
  title: ReactNode;
  standfirst: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  bed?: ReactNode;
  bedBleed?: boolean;
}) {
  return <FirmCover {...props} />;
}

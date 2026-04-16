import { forwardRef } from "react";
import { Link as RouterLink, type LinkProps as RouterLinkProps } from "react-router-dom";

import { cn } from "@/lib/utils";

type LinkProps = RouterLinkProps & {
  className?: string;
};

const Link = forwardRef<HTMLAnchorElement, LinkProps>(({ className, ...props }, ref) => (
  <RouterLink
    ref={ref}
    className={cn("font-medium text-primary transition-colors hover:underline", className)}
    {...props}
  />
));

Link.displayName = "Link";

export { Link };

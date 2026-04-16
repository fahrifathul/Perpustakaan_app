import type * as React from "react";

import { cn } from "@/lib/utils";

export type FormProps = React.FormHTMLAttributes<HTMLFormElement>;

function Form({ className, ...props }: FormProps) {
  return <form className={cn("space-y-4", className)} {...props} />;
}

export { Form };

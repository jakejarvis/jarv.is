import { cn } from "@/lib/utils";

const CodePen = ({
  username,
  id,
  defaultTab = "html",
  preview = true,
  editable = false,
  title = "CodePen embed",
  className,
  ...rest
}: {
  username: string;
  id: string;
  defaultTab?: string;
  preview?: boolean;
  editable?: boolean;
  title?: string;
} & React.ComponentProps<"iframe">) => (
  <iframe
    src={`https://codepen.io/${username}/embed/${id}/?${new URLSearchParams({
      "default-tab": `${defaultTab},result`,
      preview: `${preview}`,
      editable: `${editable}`,
    })}`}
    title={title}
    sandbox="allow-scripts allow-popups allow-forms"
    className={cn("h-[500px] w-full overflow-hidden rounded-md border-none", className)}
    {...rest}
  />
);

export { CodePen };

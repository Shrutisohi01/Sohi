import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

type MarkdownProps = {
  content: string;
  className?: string;
};

/**
 * Renders Markdown article bodies with the editorial prose styles.
 * The article UI stays identical whether content comes from JSON or MongoDB.
 */
export function Markdown({ content, className }: MarkdownProps) {
  return (
    <div className={cn("prose-editorial", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ node: _node, ...props }) => (
            <a
              {...props}
              className="text-accent underline underline-offset-4"
              rel="noopener noreferrer"
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

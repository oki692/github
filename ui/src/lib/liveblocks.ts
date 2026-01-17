export type Artifact = {
  id: string;
  type: "code" | "text" | "html" | "markdown";
  title: string;
  content: string;
  language?: string;
  createdAt: number;
  updatedAt: number;
};

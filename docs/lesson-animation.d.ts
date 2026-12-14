export interface WalkthroughStep {
  label: string;
  nodes: string[];
  active: number;
  detail: string;
  formula?: string;
  spec?: string;
  complexity?: string;
}

interface FigureText {
  title: string;
  caption: string;
}

export type WorkedFigure = FigureText & (
  | { steps: string[]; outcomes?: { condition: string; result: string }[] }
  | { headers: string[]; rows: string[][] }
);

export interface LessonAnimation {
  title: string;
  introduction?: string;
  takeaway?: string;
  frames: {
    title: string;
    explanation?: string;
    note?: string;
    statement?: string;
    question?: string;
    items?: { label?: string; value: string; focus?: boolean; previous?: string }[];
    sequence?: string[];
    outcomes?: { condition: string; result: string }[];
    table?: { headers: string[]; rows: string[][] };
  }[];
}

export function fromWalkthrough(title: string, steps: WalkthroughStep[], introduction?: string): LessonAnimation;
export function fromFigure(figure: WorkedFigure): LessonAnimation;
export function mountLessonAnimation(host: HTMLElement, examples: LessonAnimation[]): () => void;

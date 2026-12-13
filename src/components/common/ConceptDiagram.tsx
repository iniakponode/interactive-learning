import { ArrowDown, ArrowRight } from 'lucide-react';

interface FigureText {
  title: string;
  caption: string;
}

interface FlowDiagram extends FigureText {
  steps: string[];
  outcomes?: { condition: string; result: string }[];
}

interface TableDiagram extends FigureText {
  headers: string[];
  rows: string[][];
}

export type Diagram = FlowDiagram | TableDiagram;

export function ConceptDiagram({ diagram }: { diagram: Diagram }) {
  return (
    <figure className="@container space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
      <figcaption className="space-y-1">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{diagram.title}</h4>
        <p className="text-sm text-slate-600 dark:text-slate-300">{diagram.caption}</p>
      </figcaption>
      {'steps' in diagram ? <FlowView diagram={diagram} /> : (
        <div className="overflow-x-auto">
          <table aria-label={diagram.title} className="w-full table-auto border-collapse text-left text-sm text-slate-800 dark:text-slate-200">
            <thead className="bg-blue-100 dark:bg-blue-950">
              <tr>
                {diagram.headers.map((header) => (
                  <th key={header} scope="col" className="px-2 py-1.5 align-top font-semibold">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {diagram.rows.map(([rowLabel, ...values]) => (
                <tr key={rowLabel} className="border-b border-slate-200 dark:border-slate-800">
                  <th scope="row" className="px-2 py-1.5 align-top font-medium">{rowLabel}</th>
                  {values.map((value, column) => (
                    <td key={diagram.headers[column + 1]} className="px-2 py-1.5 align-top">{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </figure>
  );
}

function FlowView({ diagram }: { diagram: FlowDiagram }) {
  return (
    <>
      <ol className="flex flex-col gap-2 @md:flex-row">
        {diagram.steps.map((step, index) => (
          <li key={step} className="flex min-w-0 flex-1 flex-col items-center gap-2 @md:flex-row">
            {index > 0 && (
              <>
                <ArrowDown aria-hidden="true" className="size-4 shrink-0 text-blue-600 dark:text-blue-300 @md:hidden" />
                <ArrowRight aria-hidden="true" className="hidden size-4 shrink-0 text-blue-600 dark:text-blue-300 @md:block" />
              </>
            )}
            <span className="flex w-full min-w-0 flex-1 items-center justify-center self-stretch break-words rounded-lg border border-blue-200 bg-white px-2 py-2 text-center text-sm font-medium text-blue-950 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-100">
              {step}
            </span>
          </li>
        ))}
      </ol>
      {diagram.outcomes && (
        <ul className="grid gap-2 border-t border-slate-200 pt-3 @xs:grid-cols-2 dark:border-slate-700">
          {diagram.outcomes.map(({ condition, result }) => (
            <li key={condition} className="flex flex-col items-center gap-1 rounded-lg bg-slate-100 p-2 text-center text-sm dark:bg-slate-800">
              <span className="font-semibold text-slate-900 dark:text-white">{condition}</span>
              <ArrowDown aria-hidden="true" className="size-4 text-blue-600 dark:text-blue-300" />
              <span className="text-slate-700 dark:text-slate-200">{result}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

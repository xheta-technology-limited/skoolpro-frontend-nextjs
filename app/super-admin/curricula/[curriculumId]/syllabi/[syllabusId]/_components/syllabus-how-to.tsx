import { Text } from "@/components/ui";

const STEPS = [
  {
    title: "Pick a version",
    body: "The list on the left shows every version. Click one to open it. The published one is what teachers see today.",
  },
  {
    title: "Edit in a draft",
    body: "Open a draft (copy of the published version), then add, edit and drag topics and objectives. Teachers don't see it yet.",
  },
  {
    title: "Publish",
    body: "Publishing turns the draft into the next version (ie v1.1). The old one becomes superseded and is kept for history.",
  },
];

/** The three numbered how-to cards above the editor. */
export default function SyllabusHowTo() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {STEPS.map((step, index) => (
        <div
          key={step.title}
          className="flex flex-col gap-2 rounded-ml border border-[#D5D5FF] bg-white p-4"
        >
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-[6px] bg-primary-100 text-[0.75rem] font-semibold text-neutrals-900">
              {index + 1}
            </span>
            <Text weight="accent" scale="caption" className="text-neutrals-800">
              {step.title}
            </Text>
          </div>

          <Text scale="footnote" className="text-neutrals-700">
            {step.body}
          </Text>
        </div>
      ))}
    </div>
  );
}

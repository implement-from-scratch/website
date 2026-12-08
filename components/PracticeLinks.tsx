import { PRACTICE_SITES, PracticeTask, practiceUrl } from '@/config/practice';

interface PracticeLinksProps {
  guide: string;
  tasks: PracticeTask[];
}

/** "Practice this": graded exercises on the same topic as the chapter. */
export default function PracticeLinks({ guide, tasks }: PracticeLinksProps): React.JSX.Element | null {
  if (tasks.length === 0) return null;
  return (
    <section aria-labelledby="practice-heading" className="mt-10 rounded-[var(--r)] border border-edge bg-surface px-5 py-4">
      <h2 id="practice-heading" className="label label-plain">
        Practice this
      </h2>
      <ul className="mt-3 space-y-2">
        {tasks.map((task) => (
          <li key={task.path} className="text-[14.5px]">
            <a href={practiceUrl(task, guide)} data-testid="practice-link" className="font-semibold underline decoration-accent decoration-2 underline-offset-4">
              {task.title}
            </a>{' '}
            <span className="text-ink-3">on {PRACTICE_SITES[task.site].name}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13px] text-ink-3">
        Write it yourself in the browser and run it against tests. Both sites are run by the author of these guides.
      </p>
    </section>
  );
}

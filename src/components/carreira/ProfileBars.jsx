import ProgressBar from "@/components/glass/ProgressBar";
import { PROFILE_AXES } from "@/lib/carreiras";

export default function ProfileBars({ profile }) {
  return (
    <dl className="space-y-3">
      {PROFILE_AXES.map(({ key, label }) => (
        <div key={key}>
          <div className="mb-1.5 flex justify-between text-[12.5px]">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="num font-semibold text-ink">{profile[key]}/5</dd>
          </div>
          <ProgressBar value={profile[key] * 20} />
        </div>
      ))}
    </dl>
  );
}
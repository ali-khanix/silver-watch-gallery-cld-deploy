import Link from "next/link";
import { Plus } from "lucide-react";

type Props = {
  title: string;
  count?: number;
  action?: { href: string; label: string };
};

const AdminPageHeader = ({ title, count, action }: Props) => (
  <div className="mb-6 flex items-center justify-between gap-3">
    <h1 className="text-xl font-bold">
      {title}
      {count !== undefined && (
        <span className="ms-2 text-sm font-normal text-zinc-500">
          ({count})
        </span>
      )}
    </h1>
    {action && (
      <Link
        href={action.href}
        className="flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-2 text-sm text-white hover:bg-zinc-800 transition-colors"
      >
        <Plus size={16} />
        {action.label}
      </Link>
    )}
  </div>
);

export default AdminPageHeader;

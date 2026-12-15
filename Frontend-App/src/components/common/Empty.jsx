// Shared empty/not-found message used by list and detail pages.
import { CalendarDays } from "lucide-react";
export default function Empty({ text }) {
    return (<div className="empty-state">
      <div>
        <CalendarDays size={19}/>
      </div>
      <b>{text}</b>
      <span>Add your first record to get started.</span>
    </div>);
}

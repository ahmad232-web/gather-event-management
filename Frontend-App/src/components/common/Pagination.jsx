// Renders page controls for list screens; page state and visible rows come from hooks.
import { PAGE_SIZE } from "../../utils/pagination";

export default function Pagination({ totalItems, page, onChange }) {
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    if (totalPages <= 1)
        return null;

    return (<div className="pagination">
      <span>
        Showing {(page - 1) * PAGE_SIZE + 1}-
        {Math.min(page * PAGE_SIZE, totalItems)} of {totalItems}
      </span>
      <div>
        <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)}>
          Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button type="button" disabled={page === totalPages} onClick={() => onChange(page + 1)}>
          Next
        </button>
      </div>
    </div>);
}

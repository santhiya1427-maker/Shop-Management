import { FiInbox } from 'react-icons/fi';

export default function DataTable({
  columns,
  rows,
  rowKey = (row) => row.id,
  emptyTitle = 'No records found',
  emptyDescription = 'Added records will appear here.',
  emptyAction = null,
}) {
  if (!rows || rows.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon" aria-hidden="true">
          <FiInbox />
        </div>
        <h3 className="empty-state__title">{emptyTitle}</h3>
        <p className="empty-state__description">{emptyDescription}</p>
        {emptyAction && <div className="empty-state__action">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : ''}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

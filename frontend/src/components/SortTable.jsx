import { useState } from 'react';

export default function SortTable({ columns, data, onRowClick }) {
  const [sortKey, setSortKey] = useState(null);
  const [dir, setDir] = useState('asc');

  const sort = (key) => {
    if (sortKey === key) setDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setDir('asc'); }
  };

  const rows = sortKey
    ? [...data].sort((a, b) => {
        const av = a[sortKey] ?? '';
        const bv = b[sortKey] ?? '';
        const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
        return dir === 'asc' ? cmp : -cmp;
      })
    : data;

  return (
    <div className="tbl-wrap">
      <table>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} onClick={() => col.sortable !== false && sort(col.key)}>
                {col.label}{sortKey === col.key ? (dir === 'asc' ? ' ↑' : ' ↓') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0
            ? <tr><td colSpan={columns.length} className="empty">No records</td></tr>
            : rows.map((row, i) => (
                <tr
                  key={row.id ?? i}
                  onClick={() => onRowClick && onRowClick(row)}
                  style={onRowClick ? { cursor: 'pointer' } : {}}
                >
                  {columns.map(col => (
                    <td key={col.key}>
                      {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
          }
        </tbody>
      </table>
    </div>
  );
}

import React, { useRef, useState, useEffect } from 'react';
import { Search, X, ChevronRight } from 'lucide-react';
import Link from '@docusaurus/Link';

const pages = [
  ['/', 'Quickstart', 'dashboard grid list workspace setup'],
  ['/create', 'Create a project', 'name description color due date spring release'],
  ['/projects', 'Manage projects', 'archive restore search starred sort filter'],
  ['/tasks', 'Add and assign tasks', 'checklist my tasks owner complete assignee progress'],
  ['/settings', 'Project settings', 'edit rename update due date project color'],
  ['/troubleshooting', 'Troubleshooting', 'missing data saved local storage project task'],
];

export default function SearchBox({ mobile }) {
  return mobile ? null : <SearchDialog />;
}

function SearchDialog() {
  const modal = useRef(null);
  const [term, setTerm] = useState('');
  function open() {
    setTerm('');
    modal.current.showModal();
    modal.current.querySelector('input').focus();
  }
  useEffect(() => {
    function key(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const results = pages.filter((page) =>
    page.join(' ').toLowerCase().includes(term.trim().toLowerCase()),
  );
  return (
    <div className="guide-search">
      <button className="search-trigger" onClick={open} aria-label="Search documentation">
        <Search size={16} />
        <span>Search docs</span>
        <kbd>⌘ K</kbd>
      </button>
      <dialog
        ref={modal}
        aria-label="Search documentation"
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <div className="search-panel">
          <div>
            <Search size={19} />
            <input
              placeholder="Search guides…"
              value={term}
              aria-label="Search guides"
              onKeyDown={(e) => {
                if (e.key === 'Enter') modal.current.querySelector('a')?.click();
              }}
              onChange={(e) => setTerm(e.target.value)}
            />
            <button onClick={() => modal.current.close()} aria-label="Close search">
              <X size={20} />
            </button>
          </div>
          {results.map(([path, label]) => (
            <Link key={path} to={path} onClick={() => modal.current.close()}>
              {label}
              <ChevronRight size={16} />
            </Link>
          ))}
          {!results.length && <p>No guides found. Try “project” or “task”.</p>}
        </div>
      </dialog>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpen,
  ChevronRight,
  CircleCheck,
  FolderClosed,
  Settings2,
  Plus,
  Search,
  LayoutGrid,
  List,
  Menu,
  Star,
  Users,
  Archive,
  ArchiveRestore,
  PanelsTopLeft,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Dialog,
  Due,
  Logo,
  ProjectCard,
  ProjectForm,
  StarButton,
  Status,
  TaskForm,
  TaskList,
} from './Components';
import { projects as initial, stats, team } from './data';
import design from './design.json';
import '@fontsource-variable/inter';
import './style.css';

const storageKey = 'projecthub.v1';
const navigation = [
  ['projects', 'Projects', FolderClosed],
  ['tasks', 'My tasks', CircleCheck],
  ['team', 'Team', Users],
];

function App() {
  const [projects, setProjects] = useState(
    () => JSON.parse(localStorage.getItem(storageKey)) || initial,
  );
  const [route, setRoute] = useState(location.hash.slice(1) || 'projects');
  const [dialog, setDialog] = useState('');
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('All projects');
  const [view, setView] = useState('');
  const [sort, setSort] = useState('Default order');
  const project = projects.find((item) => route === 'project/' + item.id);
  const page = navigation.find(([key]) => key === route) || navigation[0];
  const active = projects.filter((p) => !p.archived);
  const starred = active.filter((p) => p.starred);
  const archived = projects.filter((p) => p.archived);
  const groups = { 'All projects': active, Starred: starred, Archived: archived };
  const currentView = view || (design.theme === 'classic' ? 'list' : 'grid');

  function close() {
    setDialog('');
    setMenu(false);
    setQuery('');
  }

  useEffect(() => {
    function navigate() {
      setRoute(location.hash.slice(1) || 'projects');
      close();
      window.scrollTo(0, 0);
    }
    function shortcuts(event) {
      if (event.key === 'Escape') setMenu(false);
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        event.preventDefault();
        setDialog('Search');
      }
    }
    window.addEventListener('hashchange', navigate);
    window.addEventListener('keydown', shortcuts);
    return () => {
      window.removeEventListener('hashchange', navigate);
      window.removeEventListener('keydown', shortcuts);
    };
  }, []);
  useEffect(() => {
    document.title = (project?.name || page[1]) + ' · ProjectHub';
  }, [route, project]);
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(projects));
  }, [projects]);

  function update(item) {
    setProjects((items) => items.map((p) => (p.id === item.id ? item : p)));
  }
  function saveProject(values) {
    if (dialog === 'settings') {
      update({ ...project, ...values });
    } else {
      const item = { ...values, id: crypto.randomUUID(), tasks: [], starred: false };
      setProjects([item, ...projects]);
      setTab('All projects');
      location.hash = 'project/' + item.id;
    }
    close();
  }
  function toggle(item, index) {
    const tasks = item.tasks.map((task, i) =>
      i === index ? { ...task, done: !task.done } : task,
    );
    update({ ...item, tasks });
  }
  const sorted = [...groups[tab]];
  if (sort === 'Project name') sorted.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'Due date') sorted.sort((a, b) => (a.date || '~').localeCompare(b.date || '~'));
  const allTasks = active.flatMap((p) =>
    p.tasks.map((task, index) => ({ task, index, project: p })),
  );
  const results = projects.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const myTasks = allTasks.filter((item) => item.task.owner === 0);

  return (
    <div className={'shell ' + design.theme}>
      {menu && <button className="scrim" aria-label="Close navigation" onClick={close} />}
      <aside className={menu ? 'open' : ''}>
        <Logo />
        <div className="workspace">
          <span className="workspace-icon">
            <PanelsTopLeft size={16} />
          </span>
          Forma Studio
        </div>
        <nav aria-label="Workspace">
          {navigation.map(([key, name, Icon]) => (
            <a
              key={key}
              href={'#' + key}
              onClick={() => setMenu(false)}
              className={page[0] === key ? 'active' : ''}
            >
              <Icon size={18} />
              {name}
            </a>
          ))}
        </nav>
        {starred.length > 0 && (
          <nav aria-label="Starred projects">
            <h3>Starred</h3>
            {starred.map((p) => (
              <a key={p.id} href={'#project/' + p.id} onClick={close}>
                <span className={'dot shade' + p.cover} />
                <span>{p.name}</span>
              </a>
            ))}
          </nav>
        )}
        <a className="help" href="http://127.0.0.1:3000/" target="_blank" rel="noreferrer">
          <BookOpen size={17} />
          Documentation
        </a>
        <div className="profile">
          <Avatar id={0} />
          <div>
            Maya Chen<small>Workspace owner</small>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <button
            className="icon hamburger"
            onClick={() => setMenu(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </button>
          <div className="crumb">
            <span>Workspace</span>
            <ChevronRight size={15} />
            <a href={'#' + page[0]}>{page[1]}</a>
            {project && (
              <>
                <ChevronRight size={15} />
                <b>{project.name}</b>
              </>
            )}
          </div>
          <button
            className="search"
            aria-label="Search projects"
            onClick={() => setDialog('Search')}
          >
            <Search size={16} />
            <span>Search projects</span>
            <kbd>⌘ K</kbd>
          </button>
        </header>
        <div className="content">
          {project ? (
            <>
              <div className="row title">
                <h1>
                  <Badge project={project} />
                  {project.name}
                </h1>
                <StarButton project={project} update={update} />
              </div>
              <p className="summary">{project.description}</p>
              <div className="meta">
                <Status project={project} />
                <Due date={project.date} />
                <button onClick={() => setDialog('settings')}>
                  <Settings2 size={16} />
                  Project settings
                </button>
                <button
                  onClick={() => {
                    update({ ...project, archived: !project.archived });
                    setTab(project.archived ? 'All projects' : 'Archived');
                    location.hash = 'projects';
                  }}
                >
                  {project.archived ? (
                    <>
                      <ArchiveRestore size={16} />
                      Restore
                    </>
                  ) : (
                    <>
                      <Archive size={16} />
                      Archive
                    </>
                  )}
                </button>
              </div>
              <section className="tasks">
                <div className="row">
                  <h2>
                    Tasks{' '}
                    <small>
                      {stats(project).done} of {project.tasks.length} complete
                    </small>
                  </h2>
                  <button className="primary" onClick={() => setDialog('task')}>
                    <Plus size={17} />
                    Add task
                  </button>
                </div>
                {project.tasks.length ? (
                  <TaskList
                    items={project.tasks.map((task, index) => ({ task, index, project }))}
                    toggle={toggle}
                  />
                ) : (
                  <div className="empty">
                    <CircleCheck />
                    <h2>No tasks yet</h2>
                    <p>Add the first task to get this project moving.</p>
                  </div>
                )}
              </section>
            </>
          ) : page[0] === 'tasks' ? (
            <>
              <h1>My tasks</h1>
              <p className="summary">Assigned to you across active projects.</p>
              <TaskList items={myTasks} showProject toggle={toggle} />
              {!myTasks.length && <p>No tasks assigned to you.</p>}
            </>
          ) : page[0] === 'team' ? (
            <>
              <h1>Team</h1>
              <p className="summary">Members of Forma Studio</p>
              <div className="task-list">
                {team.map((user, i) => (
                  <div className="task" key={user.name}>
                    <Avatar id={i} />
                    {user.name}
                    <span>
                      {allTasks.filter((t) => t.task.owner === i && !t.task.done).length} open
                      tasks
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="row title">
                <h1>Projects</h1>
                <button className="primary" onClick={() => setDialog('create')}>
                  <Plus size={18} />
                  {design.action}
                </button>
              </div>
              <div className="tools">
                <div className="tabs">
                  {Object.entries(groups).map(([label, items]) => (
                    <button
                      key={label}
                      aria-pressed={tab === label}
                      onClick={() => setTab(label)}
                    >
                      {label}
                      <small>{items.length}</small>
                    </button>
                  ))}
                </div>
                <select
                  aria-label="Sort projects"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option>Default order</option>
                  <option>Project name</option>
                  <option>Due date</option>
                </select>
                <div className="switch">
                  {[
                    ['grid', LayoutGrid],
                    ['list', List],
                  ].map(([style, Icon]) => (
                    <button
                      className="icon"
                      aria-pressed={currentView === style}
                      aria-label={style + ' view'}
                      key={style}
                      onClick={() => setView(style)}
                    >
                      <Icon size={16} />
                    </button>
                  ))}
                </div>
              </div>
              <section aria-label="Project collection" className={currentView}>
                {sorted.map((p) => (
                  <ProjectCard project={p} key={p.id} update={update} />
                ))}
              </section>
              {!sorted.length && (
                <div className="empty">
                  <Star />
                  <h2>
                    {tab === 'Archived'
                      ? 'No archived projects'
                      : tab === 'Starred'
                        ? 'No starred projects'
                        : 'No active projects'}
                  </h2>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      {(dialog === 'create' || dialog === 'settings') && (
        <ProjectForm
          project={dialog === 'settings' ? project : null}
          save={saveProject}
          close={close}
        />
      )}
      {dialog === 'task' && (
        <TaskForm
          close={close}
          save={(task) => {
            update({ ...project, tasks: [...project.tasks, task] });
            close();
          }}
        />
      )}
      {dialog === 'Search' && (
        <Dialog title="Search projects" close={close}>
          <input
            aria-label="Project name"
            placeholder="Search by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="results">
            {results.map((p) => (
              <a key={p.id} href={'#project/' + p.id} onClick={close}>
                <Badge project={p} />
                {p.name}
                {p.archived && ' (archived)'}
              </a>
            ))}
            {!results.length && <p>No matching projects.</p>}
          </div>
        </Dialog>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);

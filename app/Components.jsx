import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  CircleDashed,
  CircleCheck,
  CircleDot,
  Layers,
  X,
  Star,
  PanelsTopLeft,
  Smartphone,
  Shapes,
  BookOpen,
  Library,
  PenTool,
  FolderOpen,
  ListChecks,
} from 'lucide-react';
import { team, stats } from './data';
import Cover from './Cover';
import design from './design.json';

export function Logo() {
  return (
    <a className="logo" href="#projects">
      <Layers size={27} strokeWidth={2.6} />
      ProjectHub
    </a>
  );
}

export function Badge({ project }) {
  const Icon =
    [PanelsTopLeft, Smartphone, Shapes, BookOpen, Library, PenTool][project.cover] ||
    FolderOpen;
  return (
    <span className={'badge shade' + project.cover}>
      <Icon size={19} />
    </span>
  );
}

export function Avatar({ id }) {
  const user = team[id];
  return (
    <span
      className="avatar"
      title={user.name}
      aria-label={user.name}
      style={{ background: user.color }}
    >
      {user.initials}
    </span>
  );
}

export function Status({ project }) {
  const { status } = stats(project);
  const Icon = { 'In progress': CircleDot, Planned: CircleDashed, Completed: CircleCheck }[
    status
  ];
  return (
    <span className={'status ' + status.split(' ')[0]}>
      <Icon size={13} />
      {status}
    </span>
  );
}

export function Due({ date }) {
  if (!date) return null;
  const label = new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return (
    <time dateTime={date}>
      <CalendarDays size={14} />
      {label}
    </time>
  );
}

export function StarButton({ project, update }) {
  return (
    <button
      className={'icon star ' + (project.starred ? 'gold' : '')}
      aria-label={(project.starred ? 'Unstar ' : 'Star ') + project.name}
      aria-pressed={project.starred}
      onClick={() => update({ ...project, starred: !project.starred })}
    >
      <Star size={16} fill={project.starred ? 'currentColor' : 'none'} />
    </button>
  );
}

export function ProjectCard({ project, update }) {
  const { percent, done, total } = stats(project);
  const owners = [...new Set(project.tasks.map((task) => task.owner))];
  return (
    <article className="card">
      <Cover index={project.cover} />
      <StarButton project={project} update={update} />
      <div className="body">
        <Badge project={project} />
        <Status project={project} />
        <h2>
          <a href={'#project/' + project.id}>{project.name}</a>
        </h2>
        <p>{project.description}</p>
        <div className="progress">
          <span>
            <ListChecks size={16} />
            {done} of {total} tasks
          </span>
          <strong>{percent}%</strong>
        </div>
        <progress aria-label="Tasks completed" value={percent} max="100" />
      </div>
      <footer>
        <div className="faces">
          {owners.slice(0, 3).map((id) => (
            <Avatar key={id} id={id} />
          ))}
          {owners.length > 3 && <span className="avatar">+{owners.length - 3}</span>}
          {!owners.length && 'Unassigned'}
        </div>
        <Due date={project.date} />
      </footer>
    </article>
  );
}

export function Dialog({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector('input')?.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(event) => {
        if (event.target === ref.current) close();
      }}
    >
      <div className="dialog-body">
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Close" className="icon" onClick={close}>
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function ProjectForm({ project, save, close }) {
  const [cover, setCover] = useState(project?.cover ?? 0);
  const [name, setName] = useState(project?.name || '');
  const title = project ? 'Project settings' : design.action;
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    save({
      name: name.trim(),
      description: data.get('description').trim(),
      date: data.get('date'),
      cover,
    });
  }
  return (
    <Dialog title={title} close={close}>
      <form onSubmit={submit}>
        <label>
          Project name
          <input
            name="name"
            value={name}
            placeholder="e.g. Product launch"
            maxLength="60"
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            placeholder="What is this project about?"
            maxLength="140"
            defaultValue={project?.description}
          />
        </label>
        <label>
          Due date
          <input name="date" type="date" defaultValue={project?.date} />
        </label>
        <fieldset>
          <legend>Project color</legend>
          <div className="swatches">
            {['Forest', 'Coral', 'Violet', 'Sky', 'Rose', 'Amber'].map((color, i) => (
              <button
                key={color}
                type="button"
                className={'shade' + i}
                aria-label={color}
                aria-pressed={cover === i}
                onClick={() => setCover(i)}
              >
                {cover === i && <Check size={17} />}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="actions">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary" disabled={!name.trim()}>
            {project ? 'Save changes' : design.action}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export function TaskForm({ save, close }) {
  const [name, setName] = useState('');
  return (
    <Dialog title="Add task" close={close}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save({
            title: name.trim(),
            owner: Number(event.currentTarget.elements.owner.value),
            done: false,
          });
        }}
      >
        <label>
          Task name
          <input
            required
            maxLength="100"
            placeholder="What needs to happen?"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Assignee
          <select name="owner">
            {team.map((user, i) => (
              <option key={user.name} value={i}>
                {user.name}
              </option>
            ))}
          </select>
        </label>
        <div className="actions">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button disabled={!name.trim()} className="primary">
            Add task
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export function TaskList({ items, toggle, showProject = false }) {
  return (
    <div className="task-list">
      {items.map(({ project, task, index }) => (
        <div className="task" key={project.id + '-' + index}>
          <label>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => toggle(project, index)}
            />
            <span>{task.title}</span>
          </label>
          {showProject && <a href={'#project/' + project.id}>{project.name}</a>}
          <Avatar id={task.owner} />
        </div>
      ))}
    </div>
  );
}

import LessonCard from './LessonCard';

export default function LessonList({ lessons, onDeleteClick }) {
  return (
    <ul role="list" className="card-grid">
      {lessons.map(lesson => (
        <LessonCard
          key={lesson.id}
          lesson={lesson}
          onDeleteClick={onDeleteClick}
        />
      ))}
    </ul>
  );
}

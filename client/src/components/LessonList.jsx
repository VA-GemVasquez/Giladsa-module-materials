import LessonCard from './LessonCard';
import { RevealBlock } from './Motion';

export default function LessonList({ lessons, onDeleteClick }) {
  return (
    <ul role="list" className="card-grid">
      {lessons.map((lesson, idx) => (
        <RevealBlock key={lesson.id} as="li" delay={Math.min(idx, 5) * 60}>
          <LessonCard
            lesson={lesson}
            onDeleteClick={onDeleteClick}
          />
        </RevealBlock>
      ))}
    </ul>
  );
}

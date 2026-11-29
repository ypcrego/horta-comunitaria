import { FORUM_CATEGORIES } from '@/shared/constants'
import { StatCard } from '@/shared/components'

export function ForumStats({
  topics,
  replies,
  categories,
}: {
  topics: number
  replies: number
  categories: number
}) {
  const stats = [
    {
      id: 'topics',
      label: 'Tópicos',
      value: topics,
      sub: 'discussões abertas',
    },
    {
      id: 'replies',
      label: 'Respostas',
      value: replies,
      sub: 'interações registradas',
    },
    {
      id: 'categories',
      label: 'Categorias ativas',
      value: categories,
      sub: `de ${FORUM_CATEGORIES.length} disponíveis`,
    },
  ]

  return (
    <div
      className="grid gap-4 mb-6"
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}
    >
      {stats.map((stat) => (
        <StatCard
          key={stat.id}
          label={stat.label}
          value={stat.value}
          sub={stat.sub}
          testId={`forum-stat-${stat.id}`}
        />
      ))}
    </div>
  )
}

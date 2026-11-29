import type { ForumCategory } from '@/shared/types'
import { Badge, type BadgeTone } from '@/shared/components'

const CATEGORY_TONES: Record<ForumCategory, BadgeTone> = {
  Comunicados: 'success',
  Mutirões: 'warning',
  Dúvidas: 'info',
  'Plantio e manejo': 'neutral',
}

export function ForumCategoryBadge({ category }: { category: ForumCategory }) {
  return (
    <Badge tone={CATEGORY_TONES[category]} className="shrink-0">
      {category}
    </Badge>
  )
}

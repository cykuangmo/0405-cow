import { computed } from 'vue'
import { useRoute } from 'vue-router'

export function useMobileAppRoute() {
  const route = useRoute()
  return computed(() => route.path.startsWith('/mobile/app'))
}

export const cabinetRoutes = ['cabinet', 'learn', 'quiz', 'problems', 'visual', 'progress'] as const
export type CabinetRoute = typeof cabinetRoutes[number]
export const protectedRoutes = [...cabinetRoutes, 'mentor', 'profile'] as const
export type Route = 'home' | 'programming' | 'compiler' | 'mentor' | 'profile' | 'register' | 'login' | CabinetRoute

export function pathFor(route: Route) {
  if (route === 'home') return '/'
  if (route === 'profile' || route === 'compiler' || route === 'mentor' || route === 'programming' || route === 'register' || route === 'login' || route === 'cabinet') return '/' + route
  return '/cabinet/' + route
}

export function routeFrom(path: string, hash: string): Route {
  const normalized = path.replace(/\/+$/, '') || '/'
  const known = (['home', 'programming', 'profile', 'compiler', 'mentor', 'register', 'login', ...cabinetRoutes] as const).find(route => pathFor(route) === normalized)
  if (known === 'home') return cabinetRoutes.find(route => route === hash.slice(1)) ?? known
  return known ?? 'home'
}

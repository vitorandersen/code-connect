export type Route =
  | { name: 'feed' }
  | { name: 'post'; id: string }
  | { name: 'login' }
  | { name: 'signup' }
  | { name: 'not-found' }

const POST_ROUTE = /^#\/posts\/([0-9a-f-]{36})$/i

/** Reads a `#/…` location. The feed and posts are public; login and signup are for visitors. */
export function parseRoute(hash: string): Route {
  if (hash === '' || hash === '#' || hash === '#/') return { name: 'feed' }
  if (hash === '#/login') return { name: 'login' }
  if (hash === '#/cadastro') return { name: 'signup' }
  const post = POST_ROUTE.exec(hash)
  if (post) return { name: 'post', id: post[1] }
  return { name: 'not-found' }
}

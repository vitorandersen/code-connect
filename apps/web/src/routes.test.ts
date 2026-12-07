import { parseRoute } from './routes'

describe('parseRoute', () => {
  it.each(['', '#', '#/'])('reads %j as the feed', (hash) => {
    expect(parseRoute(hash)).toEqual({ name: 'feed' })
  })

  it('reads the auth pages', () => {
    expect(parseRoute('#/login')).toEqual({ name: 'login' })
    expect(parseRoute('#/cadastro')).toEqual({ name: 'signup' })
  })

  it('reads a post with its id', () => {
    const id = '3f2b8c1e-5d4a-4e7b-9c1d-2a6f8e0b4c3d'
    expect(parseRoute(`#/posts/${id}`)).toEqual({ name: 'post', id })
  })

  it.each(['#/posts/', '#/posts/abc', '#/sobre'])('reads %j as not found', (hash) => {
    expect(parseRoute(hash)).toEqual({ name: 'not-found' })
  })
})

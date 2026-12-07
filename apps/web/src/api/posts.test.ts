import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios'
import { http } from './http'
import { createComment, getPost, likePost, listComments, listPosts, unlikePost } from './posts'

// Records each request and answers 200 with `data`, standing in for the network.
function stubAdapter(data: unknown = {}) {
  const requests: InternalAxiosRequestConfig[] = []
  const adapter: AxiosAdapter = (config) => {
    requests.push(config)
    return Promise.resolve({ status: 200, statusText: '', headers: {}, config, data })
  }
  http.defaults.adapter = adapter
  return requests
}

describe('posts api', () => {
  it('lists posts with the search, sort and page in the query string', async () => {
    const requests = stubAdapter({ items: [], total: 0, page: 2, limit: 12 })

    await expect(listPosts({ q: 'react css', sort: '-likes', page: 2, limit: 12 })).resolves.toMatchObject({ page: 2 })

    expect(requests[0]).toMatchObject({
      method: 'get',
      url: '/posts',
      params: { q: 'react css', sort: '-likes', page: 2, limit: 12 },
    })
  })

  it('maps each action to its REST route', async () => {
    const requests = stubAdapter()

    await getPost('p1')
    await likePost('p1')
    await unlikePost('p1')
    await listComments('p1', { limit: 50 })
    await createComment('p1', { body: 'Oi', parentId: 'c1' })

    expect(requests.map(({ method, url }) => `${method?.toUpperCase()} ${url}`)).toEqual([
      'GET /posts/p1',
      'PUT /posts/p1/like',
      'DELETE /posts/p1/like',
      'GET /posts/p1/comments',
      'POST /posts/p1/comments',
    ])
    expect(requests[3].params).toEqual({ limit: 50 })
    expect(JSON.parse(requests[4].data as string)).toEqual({ body: 'Oi', parentId: 'c1' })
  })
})
